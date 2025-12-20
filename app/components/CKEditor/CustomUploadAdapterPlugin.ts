class CustomUploadAdapter {
  constructor(
    private loader: any,
    private uploadFn: (file: File) => Promise<string>
  ) {}

  async upload() {
    const file = await this.loader.file;
    const url = await this.uploadFn(file);
    return { default: url };
  }

  abort() {}
}

export function uploadAdapterPlugin(
  editor: any,
  uploadFn: (file: File) => Promise<string>
) {
  editor.plugins.get("FileRepository").createUploadAdapter = (loader: any) => {
    return new CustomUploadAdapter(loader, uploadFn);
  };
}
