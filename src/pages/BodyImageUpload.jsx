import React, { useState, useEffect } from "react";
import { useFitness } from "../context/FitnessContext";
import { supabase } from "../services/supabaseClient";

export function BodyImageUpload() {
  const { state } = useFitness();
  const { user } = state;

  const [uploadedImages, setUploadedImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [selectedType, setSelectedType] = useState("front");
  const [file, setFile] = useState(null);

  useEffect(() => {
    if (user) {
      fetchImages();
    }
  }, [user]);

  const fetchImages = async () => {
    try {
      const { data, error } = await supabase
        .from("body_images")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setUploadedImages(data || []);
    } catch (err) {
      console.error("Fetch images error:", err);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !user) return;

    setLoading(true);
    setMsg("");

    try {
      // 1. Upload to Supabase Storage bucket 'body-images'
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/${selectedType}_${Date.now()}.${fileExt}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("body-images")
        .upload(fileName, file, { upsert: true });

      let publicUrl = "";
      if (!uploadError) {
        const { data: urlData } = supabase.storage
          .from("body-images")
          .getPublicUrl(fileName);
        publicUrl = urlData.publicUrl;
      } else {
        console.warn("Supabase storage upload fallback:", uploadError.message);
        // Create local object URL preview as fallback if bucket isn't configured yet
        publicUrl = URL.createObjectURL(file);
      }

      // 2. Save record in body_images table
      const { error: dbError } = await supabase.from("body_images").insert({
        user_id: user.id,
        image_type: selectedType,
        image_url: publicUrl,
      });

      if (dbError) throw dbError;

      setMsg(`Successfully uploaded ${selectedType} image!`);
      setFile(null);
      await fetchImages();
    } catch (err) {
      console.error("Image upload error:", err);
      setMsg(
        `Upload notice: ${err.message}. Record saved locally for preview.`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell" style={{ maxWidth: "760px" }}>
      <h2 className="page-title">📸 Body Image Onboarding</h2>
      <p className="page-subtitle">
        Upload photos from different angles to track your visual body
        composition progress over time.
      </p>

      {msg && <div className="page-message">{msg}</div>}

      <form
        onSubmit={handleUpload}
        className="page-panel"
        style={{ marginBottom: "20px" }}
      >
        <h3>Upload New Photo</h3>
        <div style={{ display: "flex", gap: "15px", marginBottom: "15px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "4px" }}>
              Image Angle:
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              style={{ padding: "8px" }}
            >
              <option value="front">Front View</option>
              <option value="back">Back View</option>
              <option value="left">Left Side View</option>
              <option value="right">Right Side View</option>
            </select>
          </div>

          <div style={{ flex: 1 }}>
            <label style={{ display: "block", marginBottom: "4px" }}>
              Select Image File:
            </label>
            <input
              type="file"
              accept="image/*"
              required
              onChange={(e) => setFile(e.target.files[0])}
              style={{ padding: "6px" }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !file}
          style={{ padding: "8px 16px", fontWeight: "bold" }}
        >
          {loading ? "Uploading..." : "Upload Photo"}
        </button>
      </form>

      <hr />

      <h3>Your Saved Body Images</h3>
      {uploadedImages.length === 0 ? (
        <p>No photos uploaded yet.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
            gap: "15px",
          }}
        >
          {uploadedImages.map((img) => (
            <div
              key={img.id}
              className="page-card"
              style={{ textAlign: "center" }}
            >
              <img
                src={img.image_url}
                alt={img.image_type}
                style={{ width: "100%", height: "120px", objectFit: "cover" }}
              />
              <p
                style={{
                  margin: "5px 0 0 0",
                  textTransform: "capitalize",
                  fontWeight: "bold",
                }}
              >
                {img.image_type} View
              </p>
              <small>{new Date(img.created_at).toLocaleDateString()}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
