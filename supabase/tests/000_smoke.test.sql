-- Smoke test: confirms pgTAP is available. Real RLS tests arrive with the first tables.
begin;
select plan(1);
select ok(true, 'pgTAP is working');
select * from finish();
rollback;
