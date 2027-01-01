-- Documents before the consultation now go from the browser straight to the storage by a one-time link
-- (a site function takes at most 4.5 MB). The storage itself refuses anything but JPG, PNG and PDF up to 10 MB,
-- as for receipts; the server still checks every file by its bytes.
update storage.buckets
set file_size_limit = 10 * 1024 * 1024,
    allowed_mime_types = array['image/jpeg', 'image/png', 'application/pdf']
where id = 'client-documents';
