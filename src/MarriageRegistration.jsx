
import React, { useState, useRef } from 'react';
import html2pdf from 'html2pdf.js';
import './MarriageRegistration.css';
import { db, auth } from './firebase';
import { supabase } from './supabase';
import { signInAnonymously } from 'firebase/auth';
import { ref, push, set } from 'firebase/database';
import paymentQR from './assets/payment-qr.jpeg';

function MarriageRegistration({ onGoHome }) {
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(null);
  const [paymentProof, setPaymentProof] = useState(null);
  const [groomPhoto, setGroomPhoto] = useState(null);
  const [bridePhoto, setBridePhoto] = useState(null);

  const registrationFee = 21551;
const successCardRef = useRef(null);

const handleDownloadPDF = () => {
  if (!successCardRef.current) return;

  const options = {
    margin: 10,
    filename: `Vivah-Registration-${success.registrationId}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true
    },
    jsPDF: {
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait'
    }
  };

  html2pdf()
    .set(options)
    .from(successCardRef.current)
    .save();
};
  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);

    // जरूरी जानकारी की जाँच
    const requiredFields = [
      "groomName",
      "groomDob",
      "groomFather",
      "groomMother",
      "groomMobile",
      "groomAddress",
      "brideName",
      "brideDob",
      "brideFather",
      "brideMother",
      "brideMobile",
      "brideAddress",
      "applicantName",
      "applicantSide",
      "applicantRelation",
      "applicantMobile",
      "utrNumber",
    ];

    const missingFields = requiredFields.filter(
      (field) => !String(formData.get(field) || "").trim()
    );

    if (missingFields.length > 0) {
      alert("कृपया सभी जरूरी जानकारी भरें।");
      return;
    }

    // मोबाइल नंबर की जाँच
    const mobileFields = [
      "groomMobile",
      "brideMobile",
      "applicantMobile",
    ];

    for (const field of mobileFields) {
      const mobile = String(formData.get(field)).trim();

      if (!/^[6-9]\d{9}$/.test(mobile)) {
        alert("कृपया सही 10 अंकों का मोबाइल नंबर लिखें।");
        return;
      }
    }

    // फोटो की जाँच
    if (!groomPhoto || !bridePhoto) {
      alert("कृपया दूल्हा और दुल्हन दोनों की फोटो अपलोड करें।");
      return;
    }

    // भुगतान की जाँच
    if (!paymentProof) {
      alert("कृपया भुगतान की रसीद अपलोड करें।");
      return;
    }

   
    setSaving(true);

    try {
      // Firebase Anonymous Authentication
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }

      // नया Registration Reference
      const registrationRef = push(ref(db, "marriageRegistrations"));
      const registrationId = `VIVAH-${registrationRef.key}`;

      // Supabase File Upload Function
      const uploadFile = async (bucket, file, fileName) => {
        const extension = file.name.split(".").pop().toLowerCase();

        const filePath = `registrations/${registrationRef.key}/${fileName}.${extension}`;

        const { data, error } = await supabase.storage
          .from(bucket)
          .upload(filePath, file, {
            contentType: file.type,
            upsert: false,
          });

        if (error) {
          throw new Error(`${fileName} Upload Failed: ${error.message}`);
        }

        return data.path;
      };

      // Upload Groom Photo
      const groomPhotoPath = await uploadFile(
  "marriage-photos",
  groomPhoto,
  "groom-photo"
);

const bridePhotoPath = await uploadFile(
  "marriage-photos",
  bridePhoto,
  "bride-photo"
);

      // Upload Payment Receipt
      const paymentProofPath = await uploadFile(
  "marriage-payment-proofs",
  paymentProof,
  "payment-proof"
);
      // Collect Form Data
      const registrationData = {};

      for (const [key, value] of formData.entries()) {
        if (typeof value === "string") {
          registrationData[key] = value.trim();
        }
      }

      // Save Registration in Firebase
      await set(registrationRef, {
  uid: auth.currentUser.uid,
  registrationId,
  ...registrationData,

        photos: {
          groomPhotoPath,
          bridePhotoPath,
        },

        payment: {
          registrationFee,
          utrNumber: registrationData.utrNumber,
          paymentProofPath,
          status: "Pending Verification",
        },

        registrationStatus: "Pending",
        registeredAt: new Date().toISOString(),
      });

      setSuccess({
  registrationId,
  groomName: registrationData.groomName,
  brideName: registrationData.brideName,
  applicantName: registrationData.applicantName,
  utrNumber: registrationData.utrNumber,
  registrationFee,
  status: "Pending Verification",
  registeredAt: new Date().toLocaleString("hi-IN"),
});

      form.reset();

      setGroomPhoto(null);
      setBridePhoto(null);
      setPaymentProof(null);

    } catch (error) {
      console.error("Marriage Registration Error:", error);

      alert(
        "पंजीकरण जमा नहीं हो सका। कृपया पुनः प्रयास करें।\n\n" +
        error.message
      );

    } finally {
      setSaving(false);
    }
  };

  if (success) {
    return (
      <div className="marriage-success-page">
        <div className="marriage-success-card" ref={successCardRef}>

<div className="pdf-receipt-header">
  <h2>🌹 अखण्ड भारतीय स्वर्णकार सामाजिक संस्था 🌹</h2>
  <p>सम्पूर्ण भारतीय स्वर्णकार समाज उत्थान मिशन</p>
  <div className="pdf-divider"></div>
  <h3>संयुक्त विवाह पंजीकरण रसीद</h3>
  <p>सामूहिक विवाह आयोजन – 2027</p>
  <p>स्थान: रावतभाटा, जिला चित्तौड़गढ़, राजस्थान</p>
</div>

          <div className="success-icon">✓</div>

          <h1>पंजीकरण सफलतापूर्वक जमा हो गया!</h1>

          <p>
            आपका संयुक्त विवाह पंजीकरण प्राप्त हो गया है।
          </p>

          <div className="success-registration-id">
            <span>Registration ID</span>
            <strong>{success.registrationId}</strong>
          </div>

          <div className="success-details">
            <p>दूल्हे का नाम: <strong>{success.groomName}</strong></p>
            <p>दुल्हन का नाम: <strong>{success.brideName}</strong></p>
            <p>आवेदक: <strong>{success.applicantName}</strong></p>
            <p>UTR नंबर: <strong>{success.utrNumber}</strong></p>
            <p>पंजीकरण शुल्क: <strong>₹{Number(success?.registrationFee ?? 21551).toLocaleString("en-IN")}</strong></p>
            <p>पंजीकरण स्थिति: <strong>{success.status}</strong></p>
            <p>जमा करने की तारीख: <strong>{success.registeredAt}</strong></p>
          </div>

          <div className="success-pending">
            भुगतान सत्यापन के बाद पंजीकरण की अंतिम पुष्टि होगी।
          </div>

          
<button
  onClick={handleDownloadPDF}
  data-html2canvas-ignore="true"
>
  📥 PDF डाउनलोड करें
</button>

<button
  onClick={onGoHome}
  data-html2canvas-ignore="true"
>
  मुख्य पृष्ठ पर जाएँ
</button>


        </div>
      </div>
    );
  }


  return (
    
<div className="marriage-registration-page">
  <div className="marriage-registration-container">
   <form id="marriageRegistrationForm" onSubmit={handleSubmit}>
    <div className="marriage-registration-header">
      <h1>💐 सामूहिक विवाह पंजीकरण – 2027 💐</h1>
      <p>वैवाहिक परिचय सम्मेलन एवं परिवार मिलन</p>
      <p>📅 दिनांक: 20 एवं 21 अप्रैल 2027</p>
      <p>📍 स्थान: रावतभाटा, जिला चित्तौड़गढ़, राजस्थान</p>
    </div>

    <div className="marriage-registration-fee">
      <h2>संयुक्त पंजीकरण शुल्क</h2>
      <strong>₹21,551/-</strong>
      <p>दूल्हा एवं दुल्हन दोनों पक्षों का एक साथ पंजीकरण</p>
    </div>

    <div className="marriage-form-card">
      <h2>👨 दूल्हे की जानकारी</h2>
      <div className="marriage-form-grid">

        <div className="marriage-form-group">
          <label>दूल्हे का पूरा नाम *</label>
          <input type="text" name="groomName" placeholder="दूल्हे का नाम" />
        </div>

        <div className="marriage-form-group">
          <label>जन्मतिथि *</label>
          <input type="date" name="groomDob" />
        </div>

        <div className="marriage-form-group">
          <label>पिता का नाम *</label>
          <input type="text" name="groomFather" placeholder="पिता का नाम" />
        </div>

        <div className="marriage-form-group">
          <label>माता का नाम *</label>
          <input type="text" name="groomMother" placeholder="माता का नाम" />
        </div>

        <div className="marriage-form-group">
          <label>मोबाइल नंबर *</label>
          <input type="tel" name="groomMobile" maxLength="10" placeholder="10 अंकों का मोबाइल नंबर" />
        </div>

        <div className="marriage-form-group">
          <label>शिक्षा</label>
          <input type="text" name="groomEducation" placeholder="शैक्षणिक योग्यता" />
        </div>

        <div className="marriage-form-group">
          <label>व्यवसाय</label>
          <input type="text" name="groomOccupation" placeholder="व्यवसाय / नौकरी" />
        </div>

        <div className="marriage-form-group">
          <label>दूल्हे की फोटो *</label>
          <input
  type="file"
  name="groomPhoto"
  accept="image/jpeg,image/png"
  onChange={(e) => setGroomPhoto(e.target.files[0])}
/>
        </div>

        <div className="marriage-form-group full-width">
          <label>पूरा पता *</label>
          <textarea name="groomAddress" placeholder="गांव, शहर, जिला, राज्य और पिन कोड" />
        </div>

      </div>
    </div>

    <div className="marriage-form-card">
      <h2>👰 दुल्हन की जानकारी</h2>
      <div className="marriage-form-grid">

        <div className="marriage-form-group">
          <label>दुल्हन का पूरा नाम *</label>
          <input type="text" name="brideName" placeholder="दुल्हन का नाम" />
        </div>

        <div className="marriage-form-group">
          <label>जन्मतिथि *</label>
          <input type="date" name="brideDob" />
        </div>

        <div className="marriage-form-group">
          <label>पिता का नाम *</label>
          <input type="text" name="brideFather" placeholder="पिता का नाम" />
        </div>

        <div className="marriage-form-group">
          <label>माता का नाम *</label>
          <input type="text" name="brideMother" placeholder="माता का नाम" />
        </div>

        <div className="marriage-form-group">
          <label>मोबाइल नंबर *</label>
          <input type="tel" name="brideMobile" maxLength="10" placeholder="10 अंकों का मोबाइल नंबर" />
        </div>

        <div className="marriage-form-group">
          <label>शिक्षा</label>
          <input type="text" name="brideEducation" placeholder="शैक्षणिक योग्यता" />
        </div>

        <div className="marriage-form-group">
          <label>व्यवसाय</label>
          <input type="text" name="brideOccupation" placeholder="व्यवसाय / नौकरी" />
        </div>

        <div className="marriage-form-group">
          <label>दुल्हन की फोटो *</label>
          <input
  type="file"
  name="bridePhoto"
  accept="image/jpeg,image/png"
  onChange={(e) => setBridePhoto(e.target.files[0])}
/>
        </div>

        <div className="marriage-form-group full-width">
          <label>पूरा पता *</label>
          <textarea name="brideAddress" placeholder="गांव, शहर, जिला, राज्य और पिन कोड" />
        </div>

      </div>
    </div>

<div className="marriage-form-card">
  <h2>👨‍👩‍👧 परिवार के पंजीकरणकर्ता का विवरण</h2>

  <p>दूल्हा या दुल्हन की ओर से परिवार का कोई भी सदस्य पंजीकरण कर सकता है।</p>

  <div className="marriage-form-grid">

    <div className="marriage-form-group">
      <label>पंजीकरण करने वाले सदस्य का नाम *</label>
      <input
        type="text"
        name="applicantName"
        placeholder="पूरा नाम लिखें"
      />
    </div>

    <div className="marriage-form-group">
      <label>किसकी तरफ से पंजीकरण कर रहे हैं? *</label>
      <select name="applicantSide" defaultValue="">
        <option value="" disabled>चुनें</option>
        <option value="groom">दूल्हे की तरफ से</option>
        <option value="bride">दुल्हन की तरफ से</option>
        <option value="both">दोनों परिवारों की तरफ से</option>
      </select>
    </div>

    <div className="marriage-form-group">
      <label>दूल्हा / दुल्हन से रिश्ता *</label>
      <input
        type="text"
        name="applicantRelation"
        placeholder="जैसे पिता, भाई, चाचा, मामा आदि"
      />
    </div>

    <div className="marriage-form-group">
      <label>मोबाइल नंबर *</label>
      <input
        type="tel"
        name="applicantMobile"
        maxLength="10"
        placeholder="10 अंकों का मोबाइल नंबर"
      />
    </div>

    <div className="marriage-form-group">
      <label>WhatsApp नंबर</label>
      <input
        type="tel"
        name="applicantWhatsapp"
        maxLength="10"
        placeholder="WhatsApp नंबर"
      />
    </div>

  </div>
</div>

    <div className="marriage-form-card">
      <h2>💳 संयुक्त पंजीकरण शुल्क भुगतान</h2>

      <div className="marriage-payment-box">
        <h3>कुल भुगतान राशि</h3>
        <strong>₹21,551/-</strong>

        <p>दूल्हा एवं दुल्हन दोनों पक्षों के संयुक्त पंजीकरण हेतु एक ही भुगतान करें।</p>

        <img
          src={paymentQR}
          alt="Payment QR Code"
          className="marriage-payment-qr"
        />

        <p>ऊपर दिए गए QR कोड को स्कैन करके ₹21,551 का भुगतान करें।</p>
      </div>

      <div className="marriage-form-grid" style={{ marginTop: '20px' }}>

        <div className="marriage-form-group">
          <label>UPI Transaction ID / UTR नंबर *</label>
          <input
            type="text"
            name="utrNumber"
            placeholder="भुगतान का UTR नंबर लिखें"
          />
        </div>

        <div className="marriage-form-group">
          <label>भुगतान की रसीद / स्क्रीनशॉट *</label>
          <input
            type="file"
            accept="image/jpeg,image/png"
            onChange={(e) => setPaymentProof(e.target.files[0])}
          />
        </div>

      </div>
      <div className="marriage-form-submit">
  <button type="submit" disabled={saving}>
    {saving ? "कृपया प्रतीक्षा करें..." : "पंजीकरण जमा करें"}
  </button>
</div>
    </div>
    
</form>
  </div>
   
</div>

  );
}

export default MarriageRegistration;