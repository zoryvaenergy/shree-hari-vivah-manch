import { supabase } from './supabase';
import React, { useState } from 'react';
import './ParichayRegistration.css';
import { db, auth } from './firebase';
import { signInAnonymously } from 'firebase/auth';
import { ref, push, set } from 'firebase/database';
import paymentQR from './assets/payment-qr.jpeg';

function ParichayRegistration({ onGoHome }) {
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(null);
  const [paymentProof, setPaymentProof] = useState(null);
  const [extraMembers, setExtraMembers] = useState(0);

  const totalFee = 2100 + extraMembers * 500;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    const form = e.currentTarget;
    const data = new FormData(form);

    const fullName = data.get('fullName').trim();
    const gender = data.get('gender');
    const age = Number(data.get('age'));
    const mobile = data.get('mobile').trim();
    const whatsapp = data.get('whatsapp').trim();
    const guardianName = data.get('guardianName').trim();
    const city = data.get('city').trim();
    const district = data.get('district').trim();
    const state = data.get('state').trim();

    const extraMemberCount = Number(data.get('extraMembers') || 0);
    const calculatedFee = 2100 + extraMemberCount * 500;
    const utrNumber = data.get('utrNumber').trim();

    if (!/^[6-9][0-9]{9}$/.test(mobile)) {
      alert('कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।');
      return;
    }

    if (age < 18 || age > 60) {
      alert('कृपया आयु 18 से 60 वर्ष के बीच दर्ज करें।');
      return;
    }

    if (!utrNumber) {
      alert('कृपया भुगतान करने के बाद UTR / Transaction ID दर्ज करें।');
      return;
    }

    if (!Number.isInteger(extraMemberCount) || extraMemberCount < 0 || extraMemberCount > 50) {
      alert('कृपया अतिरिक्त सदस्यों की सही संख्या दर्ज करें।');
      return;
    }

    setSaving(true);

    try {
      const user =
        auth.currentUser ||
        (await signInAnonymously(auth)).user;

      const registrationRef = push(ref(db, 'parichayRegistrations'));

      const registrationId =
        `PARICHAY-2027-${registrationRef.key.slice(-6).toUpperCase()}`;
if (!paymentProof) {
  alert('कृपया भुगतान की रसीद अपलोड करें।');
  return;
}

if (paymentProof.size > 5 * 1024 * 1024) {
  alert('रसीद का आकार 5 MB से कम होना चाहिए।');
  return;
}

if (!['image/jpeg', 'image/png'].includes(paymentProof.type)) {
  alert('केवल JPG या PNG फोटो अपलोड करें।');
  return;
}

const fileExtension = paymentProof.name.split('.').pop().toLowerCase();

const paymentProofPath =
  `${user.uid}/${registrationId}-${Date.now()}.${fileExtension}`;

const { error: uploadError } = await supabase.storage
  .from('parichay-payment-proofs')
  .upload(paymentProofPath, paymentProof, {
    contentType: paymentProof.type,
    upsert: false,
  });

if (uploadError) {
  throw uploadError;
}
      const registrationData = {
        uid: user.uid,
        registrationId,
        fullName,
        gender,
        age,
        mobile,
        whatsapp,
        guardianName,
        city,
        district,
        state,

        extraMembers: extraMemberCount,
        totalFee: calculatedFee,

        utrNumber,
        paymentProofPath,
        paymentStatus: 'pending',
        paymentVerification: 'pending',

        event: 'वैवाहिक परिचय सम्मेलन एवं परिवार मिलन – 2027',
        eventDate: '20 एवं 21 अप्रैल 2027',
        createdAt: new Date().toISOString(),
      };

      await set(registrationRef, registrationData);

      setSuccess(registrationData);
      form.reset();
      setExtraMembers(0);

    } catch (error) {
      console.error('Parichay Registration Error:', error);
      alert('पंजीकरण सेव नहीं हो पाया। कृपया दोबारा प्रयास करें।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="parichay-page">
      <div className="parichay-card">

        <button
          type="button"
          className="parichay-back-btn"
          onClick={onGoHome}
        >
          ← मुख्य पृष्ठ पर जाएँ
        </button>

        {success ? (
          <div className="parichay-success">
            <h1>🌹 पंजीकरण सफल 🌹</h1>

            <p>आपका परिचय सम्मेलन पंजीकरण सफलतापूर्वक सेव हो गया है।</p>

            <h2>{success.fullName}</h2>

            <p>
              <strong>पंजीकरण ID:</strong> {success.registrationId}
            </p>

            <p>
              <strong>कुल सदस्य:</strong> {3 + success.extraMembers}
            </p>

            <p>
              <strong>कुल शुल्क:</strong> ₹{success.totalFee.toLocaleString('en-IN')}
            </p>

            <p>
              <strong>UTR नंबर:</strong> {success.utrNumber}
            </p>

            <p>
              <strong>भुगतान स्थिति:</strong> समिति द्वारा जाँच बाकी
            </p>

            <button type="button" onClick={() => setSuccess(null)}>
              नया पंजीकरण करें
            </button>
          </div>
        ) : (
          <>
            <h1>🌹 परिचय सम्मेलन पंजीकरण 🌹</h1>

            <p className="parichay-subtitle">
              वैवाहिक परिचय सम्मेलन एवं परिवार मिलन – 2027
            </p>

            <div className="parichay-event-info">
              <p>📅 20 एवं 21 अप्रैल 2027</p>
              <p>📍 रावतभाटा, जिला चित्तौड़गढ़, राजस्थान</p>
            </div>

            <form onSubmit={handleSubmit}>

              <label>युवक / युवती का पूरा नाम *</label>
              <input
                name="fullName"
                type="text"
                placeholder="पूरा नाम लिखें"
                required
              />

              <label>लिंग *</label>
              <select name="gender" required defaultValue="">
                <option value="" disabled>चयन करें</option>
                <option value="पुरुष">पुरुष</option>
                <option value="महिला">महिला</option>
              </select>

              <label>आयु (वर्ष में) *</label>
              <input
                name="age"
                type="number"
                min="18"
                max="60"
                placeholder="आयु लिखें"
                required
              />

              <label>मोबाइल नंबर *</label>
              <input
                name="mobile"
                type="tel"
                pattern="[6-9][0-9]{9}"
                maxLength="10"
                placeholder="10 अंकों का मोबाइल नंबर"
                required
              />

              <label>व्हाट्सएप नंबर</label>
              <input
                name="whatsapp"
                type="tel"
                pattern="[0-9]{10}"
                maxLength="10"
                placeholder="व्हाट्सएप नंबर"
              />

              <label>अभिभावक का नाम *</label>
              <input
                name="guardianName"
                type="text"
                placeholder="पिता / माता / अभिभावक का नाम"
                required
              />

              <label>शहर / गाँव *</label>
              <input
                name="city"
                type="text"
                placeholder="शहर या गाँव"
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

              <label>
                अतिरिक्त सदस्य (वर-वधू और माता-पिता के अलावा) *
              </label>

              <input
                type="number"
                name="extraMembers"
                min="0"
                max="50"
                value={extraMembers}
                onChange={(e) =>
                  setExtraMembers(
                    Math.min(50, Math.max(0, Number(e.target.value)))
                  )
                }
                required
              />

              <div className="parichay-fee-box">
                <h3>सम्मेलन पंजीकरण शुल्क</h3>
                <p>वर-वधू और माता-पिता: ₹2,100</p>
                <p>अतिरिक्त सदस्य: {extraMembers} × ₹500</p>
                <h2>कुल शुल्क: ₹{totalFee.toLocaleString('en-IN')}</h2>
              </div>

              <div className="parichay-payment-box">
                <h3>💳 सम्मेलन शुल्क जमा करें</h3>

                <p>
                  कृपया ऊपर दिखाई गई कुल राशि QR कोड स्कैन करके जमा करें।
                </p>

                <img
                  src={paymentQR}
                  alt="सम्मेलन शुल्क भुगतान QR Code"
                  className="parichay-payment-qr"
                />

                <p>
                  <strong>
                    भुगतान राशि: ₹{totalFee.toLocaleString('en-IN')}
                  </strong>
                </p>

                <label>
                  भुगतान के बाद UTR / Transaction ID दर्ज करें *
                </label>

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
  onChange={(e) => setPaymentProof(e.target.files[0] || null)}
  required
/>
<small>JPG या PNG फोटो अपलोड करें। अधिकतम 5 MB।</small>
              </div>

              <button type="submit" disabled={saving}>
                {saving
                  ? 'पंजीकरण सेव हो रहा है...'
                  : 'परिचय सम्मेलन पंजीकरण करें'}
              </button>

            </form>

            <p className="parichay-footer">
              🌹 अखण्ड भारतीय स्वर्णकार सामाजिक संस्था 🌹
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default ParichayRegistration;
