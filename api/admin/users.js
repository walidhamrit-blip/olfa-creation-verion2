import supabase from '../db-client.js';
import { allow, requireAdmin, assertCsrf, audit, badRequest, sendError } from '../_shared/auth.js';

export default async function handler(req, res) {
  if (!allow(req, res)) return;

  try {
    if (req.method === 'GET') {
      const ctx = await requireAdmin(req, res, 'users');
      if (!ctx) return;
      const [{ data, error }, { data: roles, error: rolesError }] = await Promise.all([
        supabase.from('admins').select('*, role:roles(*)').order('created_at', { ascending: true }),
        supabase.from('roles').select('id, key, label, permissions').order('id', { ascending: true }),
      ]);
      if (error) throw error;
      if (rolesError) throw rolesError;
      return res.status(200).json({
        admins: (data || []).map((admin) => ({
          id: admin.id,
          email: admin.email,
          full_name: admin.full_name,
          is_active: admin.is_active,
          created_at: admin.created_at,
          role_id: admin.role_id,
          role_key: admin.role?.key || null,
          role_label: admin.role?.label || null,
        })),
        roles: roles || [],
      });
    }

    if (req.method === 'POST') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'users');
      if (!ctx) return;

      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');
      const fullName = String(req.body?.full_name || '').trim();
      const roleId = Number(req.body?.role_id);

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return badRequest(res, 'Adresse e-mail invalide.');
      if (password.length < 8) return badRequest(res, 'Mot de passe de 8 caractères minimum.');
      if (fullName.length < 2) return badRequest(res, 'Nom requis.');
      if (!Number.isInteger(roleId)) return badRequest(res, 'Rôle requis.');

      const { data: role } = await supabase
        .from('roles')
        .select('id')
        .eq('id', roleId)
        .maybeSingle();
      if (!role) return badRequest(res, 'Rôle introuvable.');

      const { data: existing } = await supabase
        .from('admins')
        .select('id')
        .eq('email', email)
        .maybeSingle();
      if (existing) return res.status(409).json({ error: 'Un administrateur utilise déjà cette adresse.' });

      const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      if (authError) {
        if (/already registered|already exists/i.test(authError.message))
          return res.status(409).json({ error: 'Un compte existe déjà pour cette adresse.' });
        throw authError;
      }

      const { data, error } = await supabase
        .from('admins')
        .insert({
          email,
          full_name: fullName,
          role_id: roleId,
          is_active: true,
        })
        .select('*')
        .single();
      if (error) {
        if (authUser?.user) await supabase.auth.admin.deleteUser(authUser.user.id);
        throw error;
      }

      await audit(ctx, req, 'admin.create', 'admins', data.id, { email, role_id: roleId });
      return res.status(201).json({ admin: data });
    }

    if (req.method === 'PATCH') {
      if (!assertCsrf(req, res)) return;
      const ctx = await requireAdmin(req, res, 'users');
      if (!ctx) return;
      const id = Number(req.body?.id);
      if (!Number.isInteger(id)) return badRequest(res, 'Identifiant requis.');

      const patch = {};
      if (req.body?.full_name !== undefined) {
        const name = String(req.body.full_name).trim();
        if (name.length < 2) return badRequest(res, 'Nom invalide.');
        patch.full_name = name;
      }
      if (req.body?.role_id !== undefined) {
        const roleId = Number(req.body.role_id);
        if (!Number.isInteger(roleId)) return badRequest(res, 'Rôle invalide.');
        patch.role_id = roleId;
      }
      if (req.body?.is_active !== undefined) {
        if (id === ctx.admin.id && req.body.is_active === false)
          return badRequest(res, 'Vous ne pouvez pas désactiver votre propre compte.');
        patch.is_active = Boolean(req.body.is_active);
      }

      if (!Object.keys(patch).length) return badRequest(res, 'Aucune modification.');
      const { data, error } = await supabase
        .from('admins')
        .update(patch)
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw error;
      await audit(ctx, req, 'admin.update', 'admins', id, { fields: Object.keys(patch) });
      return res.status(200).json({ admin: data });
    }

    return res.status(405).json({ error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendError(res, err);
  }
}
