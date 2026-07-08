export type StoredFile = {
  originalName: string;
  storedName: string;
  path: string;
  mimeType: string;
  sizeBytes: number;
};

export interface FileStorage {
  save(file: File, directory: string): Promise<StoredFile>;
  delete(path: string): Promise<void>;
}
