import React, { useState } from 'react';
import './GuestRegistration.css';
import { QRCodeSVG } from 'qrcode.react';
import { db, auth } from './firebase';
import { supabase } from './supabase';
import { signInAnonymously } from 'firebase/auth';
import { ref, push, set } from 'firebase/database';
import html2canvas from 'html2canvas';
import paymentQR from './assets/payment-qr.jpeg';
function GuestRegistration({ onGoHome }) {
  const [saving, setSaving] = useState(false);
const [guestCard, setGuestCard] = useState(null);
const [guestPhoto, setGuestPhoto] = useState(null);
const [totalMembers, setTotalMembers] = useState(1);
const [paymentProof, setPaymentProof] = useState(null);
const calculatedFee = totalMembers * 300;
const downloadGuestCard = async () => {
  const cardElement = document.querySelector('.guest-digital-card');

  if (!cardElement) {
    alert('अतिथि कार्ड नहीं मिला।');
    return;
  }

  try {
    const canvas = await html2canvas(cardElement, {
      scale: 3,
      useCORS: true,
      backgroundColor: '#fffaf0',
    });

    const image = canvas.toDataURL('image/png');
    const link = document.createElement('a');

    link.download = `${guestCard.guestId}.png`;
    link.href = image;
    link.click();
  } catch (error) {
    console.error('Card Download Error:', error);
    alert('कार्ड डाउनलोड नहीं हो पाया। कृपया दोबारा प्रयास करें।');
  }
};
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setSaving(true);

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);

      const fullName = formData.get('fullName').trim();
      const mobile = formData.get('mobile').trim();
      const whatsapp = formData.get('whatsapp').trim();
      const totalMembers = Number(formData.get('totalMembers'));
      const calculatedFee = totalMembers * 300;
      const city = formData.get('city').trim();
      const district = formData.get('district').trim();
      const state = formData.get('state').trim();
      const address = formData.get('address').trim();
const utrNumber = formData.get('utrNumber').trim();

if (!paymentProof) {
  alert('कृपया भुगतान की रसीद अपलोड करें।');
  return;
}

if (paymentProof.size > 5 * 1024 * 1024) {
  alert('भुगतान की रसीद 5 MB से कम होनी चाहिए।');
  return;
}
      if (!/^[6-9][0-9]{9}$/.test(mobile)) {
        alert('कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।');
        return;
      }

      const user =
        auth.currentUser ||
        (await signInAnonymously(auth)).user;

      const guestRef = push(ref(db, 'guestRegistrations'));
      const recordKey = guestRef.key;

     
const guestId = `GUEST-2027-${recordKey.slice(-6).toUpperCase()}`;

// फोटो का आकार जाँचें
if (!guestPhoto) {
  alert('कृपया अतिथि की फोटो अपलोड करें।');
  return;
}

if (guestPhoto.size > 5 * 1024 * 1024) {
  alert('फोटो का आकार 5 MB से कम होना चाहिए।');
  return;
}

// Supabase में फोटो अपलोड करें
const extension = guestPhoto.name.split('.').pop().toLowerCase();
const photoPath = `${user.uid}/${guestId}-${Date.now()}.${extension}`;

const { error: uploadError } = await supabase.storage
  .from('shree-hari-guest-photos')
  .upload(photoPath, guestPhoto, {
    contentType: guestPhoto.type,
    upsert: false,
  });

if (uploadError) {
  throw uploadError;
}

// भुगतान रसीद का Supabase में सुरक्षित अपलोड
const proofExtension = paymentProof.name.split('.').pop().toLowerCase();

const paymentProofPath = `${user.uid}/${guestId}-payment-${Date.now()}.${proofExtension}`;

const { error: paymentUploadError } = await supabase.storage
  .from('guest-payment-proofs')
  .upload(paymentProofPath, paymentProof, {
    contentType: paymentProof.type,
    upsert: false,
  });

if (paymentUploadError) {
  throw paymentUploadError;
}

const guestData = {
  uid: user.uid,
  guestId,
  fullName,
  mobile,
  whatsapp,
  totalMembers,
  city,
  district,
  state,
  address,

calculatedFee,
utrNumber,
paymentProofPath,
paymentStatus: 'pending',

  photoPath,
  createdAt: new Date().toISOString(),
};

await set(guestRef, guestData);

setGuestCard({
  ...guestData,
  photoPreview: URL.createObjectURL(guestPhoto),
});


    } catch (error) {
      console.error('Guest Registration Error:', error);
      alert('पंजीकरण सेव नहीं हो पाया। कृपया दोबारा प्रयास करें।');
    } finally {
      setSaving(false);
    }
  };

return (
  <div className="guest-registration-page">

    {guestCard ? (

      <div className="guest-registration-card guest-digital-card">

        <h1>🌹 अतिथि प्रवेश कार्ड 🌹</h1>

        <p className="guest-subtitle">
          वैवाहिक परिचय सम्मेलन एवं परिवार मिलन – 2027
        </p>

        <div className="guest-event-info">
          <p>📅 20 एवं 21 अप्रैल 2027</p>
          <p>📍 रावतभाटा, जिला चित्तौड़गढ़, राजस्थान</p>
        </div>

        <div className="guest-card-details">
{guestCard.photoPreview && (
  <img
    src={guestCard.photoPreview}
    alt="अतिथि की फोटो"
    className="guest-card-photo"
  />
)}
          <h2>{guestCard.fullName}</h2>

          <p>
            <strong>अतिथि ID:</strong> {guestCard.guestId}
          </p>

          <p>
            <strong>परिवार के सदस्य:</strong> {guestCard.totalMembers}
          </p>

          <p>
            <strong>शहर / गाँव:</strong> {guestCard.city}
          </p>

          <div className="guest-qr-code">
            <QRCodeSVG
              value={guestCard.guestId}
              size={180}
              level="H"
            />
            <p>अतिथि पहचान QR कोड</p>
          </div>

        </div>

        <h3 className="guest-card-organization">
          🌹 अखण्ड भारतीय स्वर्णकार सामाजिक संस्था 🌹
        </h3>

        <div className="guest-card-actions" data-html2canvas-ignore="true">

         <button
  type="button"
  className="guest-submit-btn"
  onClick={downloadGuestCard}
>
  📥 अतिथि कार्ड डाउनलोड करें
</button>
          <button
            type="button"
            className="guest-back-btn"
            onClick={onGoHome}
          >
            ← मुख्य पृष्ठ पर जाएँ
          </button>

        </div>

      </div>

    ) : (

      <div className="guest-registration-card">

        <button
          type="button"
          className="guest-back-btn"
          onClick={onGoHome}
        >
          ← मुख्य पृष्ठ पर जाएँ
        </button>

        <h1>🌹 अतिथि पंजीकरण 🌹</h1>

        <p className="guest-subtitle">
          वैवाहिक परिचय सम्मेलन एवं परिवार मिलन – 2027
        </p>

        <div className="guest-event-info">
          <p>📅 20 एवं 21 अप्रैल 2027</p>
          <p>📍 रावतभाटा, जिला चित्तौड़गढ़, राजस्थान</p>
        </div>

        <form onSubmit={handleSubmit}>

          <label>अतिथि का पूरा नाम *</label>
          <input
            name="fullName"
            type="text"
            placeholder="अपना पूरा नाम लिखें"
            required
          />

          <label>मोबाइल नंबर *</label>
          <input
            name="mobile"
            type="tel"
            placeholder="10 अंकों का मोबाइल नंबर"
            pattern="[6-9][0-9]{9}"
            maxLength="10"
            required
          />

          <label>व्हाट्सएप नंबर</label>
          <input
            name="whatsapp"
            type="tel"
            placeholder="व्हाट्सएप नंबर"
            pattern="[0-9]{10}"
            maxLength="10"
          />

          <label>परिवार के कुल सदस्यों की संख्या *</label>
<input
  name="totalMembers"
  type="number"
  min="1"
  max="100"
  value={totalMembers}
  onChange={(e) =>
    setTotalMembers(Math.max(1, Number(e.target.value)))
  }
  placeholder="कुल सदस्य"
  required
/>

          <label>शहर / गाँव *</label>
          <input
            name="city"
            type="text"
            placeholder="शहर या गाँव का नाम"
            required
          />

          <label>जिला *</label>
          <input
            name="district"
            type="text"
            placeholder="जिले का नाम"
            required
          />

          <label>राज्य *</label>
          <input
            name="state"
            type="text"
            placeholder="राज्य का नाम"
            required
          />
<label>अतिथि की फोटो अपलोड करें *</label>
<input
  type="file"
  name="guestPhoto"
  accept="image/jpeg,image/png,image/webp"
  onChange={(e) => setGuestPhoto(e.target.files[0] || null)}
  required
/>
<small>कृपया JPG, PNG या WEBP फोटो चुनें। अधिकतम 5 MB।</small>
          <label>पूरा पता *</label>
          <textarea
            name="address"
            placeholder="अपना पूरा पता लिखें"
            rows="3"
            required
          />
<div className="guest-payment-box">

  <h3>💳 अतिथि पंजीकरण शुल्क जमा करें</h3>

  <p>
    प्रति व्यक्ति शुल्क: ₹300
  </p>

  <h2>
    कुल भुगतान राशि: ₹{calculatedFee.toLocaleString('en-IN')}
  </h2>

  <p>
    कृपया QR कोड स्कैन करके ऊपर दिखाई गई कुल राशि जमा करें।
  </p>

  <img
    src={paymentQR}
    alt="अतिथि पंजीकरण भुगतान QR कोड"
    className="guest-payment-qr"
  />

  <label>भुगतान के बाद UTR / Transaction ID दर्ज करें *</label>
  <input
    type="text"
    name="utrNumber"
    placeholder="भुगतान का UTR / Transaction ID"
    maxLength="22"
    required
  />

  <label>भुगतान की रसीद / स्क्रीनशॉट अपलोड करें *</label>
  <input
    type="file"
    accept="image/jpeg,image/png"
    onChange={(e) =>
      setPaymentProof(e.target.files[0] || null)
    }
    required
  />

  <small>JPG या PNG फोटो चुनें। अधिकतम 5 MB।</small>

</div>
          <button
            type="submit"
            className="guest-submit-btn"
            disabled={saving}
          >
            {saving
              ? 'पंजीकरण सेव हो रहा है...'
              : 'अतिथि पंजीकरण करें'}
          </button>

        </form>

        <p className="guest-footer">
          🌹 अखण्ड भारतीय स्वर्णकार सामाजिक संस्था 🌹
        </p>

      </div>

    )}

  </div>
);
}
export default GuestRegistration;

