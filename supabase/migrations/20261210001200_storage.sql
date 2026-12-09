-- 001200 · Private storage for receipts. The server uploads with the secret key; the lawyer reads after the code.
-- Size and file types are checked by the server (src/config); the bucket only stays private.

insert into storage.buckets (id, name, public) values ('receipts', 'receipts', false)
on conflict (id) do update set public = false;

create policy receipts_lawyer_read on storage.objects for select to authenticated
  using (bucket_id = 'receipts' and private.is_lawyer());
