import { useState, useCallback } from 'react';
import { pickFile } from '../lib/filePicker';
import { uploadImage } from '../lib/storage';

type Bucket = 'covers' | 'documents';

export interface FileUpload {
  uri: string | undefined;
  uploading: boolean;
  pick: () => Promise<void>;
  set: (uri: string | undefined) => void;
  clear: () => void;
}

export function useFileUpload(bucket: Bucket = 'documents'): FileUpload {
  const [uri, setUri] = useState<string | undefined>();
  const [uploading, setUploading] = useState(false);

  const pick = useCallback(async () => {
    const res = await pickFile();
    if (!res) return;
    setUri(res.uri);
    setUploading(true);
    try {
      const remote = await uploadImage(bucket, res.uri);
      setUri(remote);
    } catch {
      // keep local URI — ensureRemote in the repo retries on save
    } finally {
      setUploading(false);
    }
  }, [bucket]);

  const set = useCallback((u: string | undefined) => {
    setUri(u);
    setUploading(false);
  }, []);

  const clear = useCallback(() => {
    setUri(undefined);
    setUploading(false);
  }, []);

  return { uri, uploading, pick, set, clear };
}
