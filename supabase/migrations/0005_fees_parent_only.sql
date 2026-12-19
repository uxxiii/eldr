-- Bills and payments are for parents only: a student login sees homework and
-- attendance, never fees. (0004 let any linked portal account read them.)

drop policy if exists "portal read invoices" on public.invoices;
create policy "portal read invoices" on public.invoices for select to authenticated
  using (public.is_parent() and public.can_access_student(student_id));

drop policy if exists "portal read payments" on public.payments;
create policy "portal read payments" on public.payments for select to authenticated
  using (public.is_parent() and public.can_access_student(student_id));
