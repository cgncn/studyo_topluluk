-- Task 6.6: completed investments on the site. Only what Yönetim publishes (closed, with the
-- company's written consent) reaches pub_ tables; the site sees the cumulative total and count,
-- and the company names with their closing year. Never a per-company amount, never an investor.

create view public.public_investment_totals with (security_invoker = false) as
  select cumulative_amount, investment_count, updated_at
  from public.pub_investment_totals
  order by updated_at desc
  limit 1;

create view public.public_investments with (security_invoker = false) as
  select company_name, closed_year
  from public.pub_investments
  order by closed_year desc, company_name;

grant select on public.public_investment_totals, public.public_investments to anon, authenticated;
