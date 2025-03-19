export const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setFile: (file: any) => void,
    setFileLoading: (loading: boolean) => void,
    setFormData: (data: any) => void,
    setErrors: (errors: any) => void
  ) => {
    const file = e.target.files?.[0];
  
    if (!file) {
      setErrors((prev) => ({ ...prev, product_files: "No file selected." }));
      return;
    }
  
    setFileLoading(true);
  
    try {
      const fileFormData = new FormData();
      fileFormData.append("file", file);
  
      const mediaRes = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/product_files`, {
        method: "POST",
        credentials: "include",
        body: fileFormData,
      });
  
      const mediaData = await mediaRes.json();
  
      if (mediaRes.ok) {
        const uploadedFile = {
          id: mediaData.doc.id,
          filename: mediaData.doc.filename,
          url: mediaData?.doc?.url,
        };
        setFile(uploadedFile);
        setFormData((prevData) => ({ ...prevData, product_files: uploadedFile }));
        setErrors((prev) => ({ ...prev, product_files: "" }));
      } else {
        setErrors((prev) => ({ ...prev, product_files: "File upload failed." }));
      }
    } catch (error) {
      setErrors((prev) => ({ ...prev, product_files: "File upload failed." }));
    } finally {
      setFileLoading(false);
    }
  };
  
  export const handleRemoveFile = (
    setFile: (file: any) => void,
    setFormData: (data: any) => void
  ) => {
    setFile(null);
    setFormData((prevData) => ({ ...prevData, product_files: null }));
  };
  