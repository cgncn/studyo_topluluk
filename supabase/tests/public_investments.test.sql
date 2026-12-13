-- Task 6.6: the site sees the total, the count and company names with year; nothing else.
begin;
select plan(5);

insert into public.pub_investment_totals (cumulative_amount, investment_count) values (2500000, 2);
insert into public.pub_investments (yonetim_id, company_name, closed_year)
values ('00000000-0000-4000-8000-0000000000e1', 'Örnek Girişim', 2026);

set local role anon;
select is((select cumulative_amount from public.public_investment_totals), 2500000.00::numeric,
  'anyone sees the cumulative total');
select is((select company_name || ' ' || closed_year from public.public_investments), 'Örnek Girişim 2026',
  'and the company with its closing year');
select is((select count(*) from information_schema.columns
           where table_name = 'public_investments' and column_name not in ('company_name', 'closed_year')),
  0::bigint, 'no amount or investor column per company');
select throws_ok($$ select * from public.pub_investments $$, '42501', null, 'the pub table itself is closed');
reset role;
set local role authenticated;
select throws_ok($$ insert into public.pub_investments (yonetim_id, company_name, closed_year)
  values (gen_random_uuid(), 'X', 2026) $$, '42501', null, 'only sync-in writes');
reset role;

select * from finish();
rollback;
