-- 【修复 permission denied 报错】
-- 你的表已经建好了,只需在 Supabase → SQL Editor 里跑这两句,
-- 把表的读写权限授予 service_role,后端就能正常写入了。

grant select, insert, update, delete on table hotspots to service_role;
grant select, insert, update, delete on table pets to service_role;
