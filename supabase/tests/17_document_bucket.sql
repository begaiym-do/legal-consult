-- Documents bucket: private, only small JPG/PNG/PDF (the browser uploads straight to it).
begin;
create extension if not exists pgtap with schema extensions;
select plan(3);

select is((select public from storage.buckets where id = 'client-documents'), false, 'documents bucket stays private');
select is((select file_size_limit from storage.buckets where id = 'client-documents'), 26214400::bigint, 'documents up to 25 MB');
select is((select allowed_mime_types from storage.buckets where id = 'client-documents'),
  array['image/jpeg', 'image/png', 'application/pdf'], 'documents: only JPG, PNG and PDF');

select * from finish();
rollback;
