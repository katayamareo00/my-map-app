import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import { useState, useEffect } from "react";
import L from "leaflet";

const customIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

function LocationMarker({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
}

export default function App() {
  const [markers, setMarkers] = useState([]);
  const [formVisible, setFormVisible] = useState(false);
  const [newMarkerPos, setNewMarkerPos] = useState(null);
  const [form, setForm] = useState({ name: "", comment: "", image: null });

  // ✅ localStorage から復元
  useEffect(() => {
    const saved = localStorage.getItem("markers");
    if (saved) {
      try {
        setMarkers(JSON.parse(saved));
      } catch (e) {
        console.error("復元エラー:", e);
      }
    }
  }, []);

  // ✅ 保存関数（毎回呼び出す）
  const saveMarkers = (updated) => {
    setMarkers(updated);
    localStorage.setItem("markers", JSON.stringify(updated));
  };

  const handleMapClick = (latlng) => {
    setNewMarkerPos(latlng);
    setFormVisible(true);
  };

  // ✅ Base64変換して保存
  const handleAddMarker = () => {
    if (!newMarkerPos) return;

    const save = (base64Image = null) => {
      const newMarker = {
        position: newMarkerPos,
        name: form.name || "名称未設定",
        comment: form.comment || "",
        image: base64Image,
        likes: 0,
        comments: [],
      };
      const updated = [...markers, newMarker];
      saveMarkers(updated);
      setForm({ name: "", comment: "", image: null });
      setFormVisible(false);
      setNewMarkerPos(null);
    };

    if (form.image) {
      const reader = new FileReader();
      reader.onload = () => {
        save(reader.result); // Base64 文字列として保存
      };
      reader.readAsDataURL(form.image);
    } else {
      save(null);
    }
  };

  const handleDeleteMarker = (index) => {
    if (window.confirm("このピンを削除しますか？")) {
      const updated = markers.filter((_, i) => i !== index);
      saveMarkers(updated);
    }
  };

  const handleLike = (index) => {
    const updated = markers.map((m, i) =>
      i === index ? { ...m, likes: m.likes + 1 } : m
    );
    saveMarkers(updated);
  };

  const handleAddComment = (index, text) => {
    if (!text) return;
    const updated = markers.map((m, i) =>
      i === index ? { ...m, comments: [...m.comments, text] } : m
    );
    saveMarkers(updated);
  };

  return (
    <div style={{ height: "100vh", width: "100vw" }}>
      <MapContainer
        center={[34.6851, 135.8048]} // 奈良市
        zoom={13}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        <LocationMarker onMapClick={handleMapClick} />

        {markers.map((m, i) => (
          <Marker key={i} position={m.position} icon={customIcon}>
            <Popup>
              <h3>{m.name}</h3>
              <p>{m.comment}</p>
              {m.image && (
                <img
                  src={m.image}
                  alt="場所の画像"
                  style={{ width: "120px", borderRadius: "8px" }}
                />
              )}
              <p>👍 {m.likes}</p>
              <button onClick={() => handleLike(i)}>共感する</button>
              <button onClick={() => handleDeleteMarker(i)}>🗑 削除</button>

              <h4>コメント</h4>
              <ul>
                {m.comments.map((c, j) => (
                  <li key={j}>・{c}</li>
                ))}
              </ul>
              <input
                type="text"
                placeholder="コメントを書く（Enterで追加）"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleAddComment(i, e.target.value);
                    e.target.value = "";
                  }
                }}
              />
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {formVisible && (
        <div
          style={{
            position: "absolute",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            background: "white",
            padding: 16,
            borderRadius: 12,
            boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
            width: 300,
            zIndex: 9999,
          }}
        >
          <h3>新しい場所を追加</h3>
          <input
            type="text"
            placeholder="場所の名前"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <br />
          <textarea
            placeholder="現状・コメント"
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
            rows={3}
          />
          <br />
          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              setForm({ ...form, image: e.target.files[0] })
            }
          />
          <br />
          <button onClick={handleAddMarker}>保存</button>
          <button onClick={() => setFormVisible(false)}>キャンセル</button>
        </div>
      )}
    </div>
  );
}
