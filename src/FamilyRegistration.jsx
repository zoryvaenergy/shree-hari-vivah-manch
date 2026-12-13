import digitalSevaCardPreview from "./assets/digital-seva-card-preview.png";
import { useState } from "react";
import { ref, push, set } from "firebase/database";
import { db, auth } from "./firebase";
import { signInAnonymously } from "firebase/auth";
import { supabase } from "./supabase";
import "./FamilyRegistration.css";
import { toPng } from "html-to-image";
import shriNarayan from "./assets/shri-narayan.png";
import varVadhuMala from "./assets/var-vadhu-mala.png";
const initialForm = {
  photo: null,

  // व्यक्तिगत परिचय
  fullName: "",
  gender: "",
  dateOfBirth: "",
  birthTime: "",
  birthPlace: "",
  age: "",
  height: "",
  complexion: "",
  bloodGroup: "",
  maritalStatus: "",

  // शिक्षा एवं व्यवसाय
  education: "",
  occupation: "",
  income: "",
  incomeType: "मासिक",

  // माता-पिता
  fatherName: "",
  fatherOccupation: "",
  motherName: "",
  motherOccupation: "",

  // सामाजिक जानकारी
  gotra: "",
  mamaGotra: "",
  swarnkarClass: "",
  manglikStatus: "",
  familyStatus: "",

  // भाई-बहन
  siblings: "",

  // निवास एवं संपर्क
  city: "",
  district: "",
  state: "",
  fullAddress: "",

  // जीवनसाथी की प्राथमिकता
  priority: "",
  expectations: "",

  // जानकारी भेजने वाले का विवरण
  senderName: "",
  senderRelation: "",
  senderMobile: "",
};

// Input Component
function Input({
  form,
  handleChange,
  label,
  name,
  type = "text",
  placeholder = "",
  required = false,
}) {
  return (
    <div className="form-group">
      <label htmlFor={name}>
        {label} {required && <span>*</span>}
      </label>

      <input
        id={name}
        type={type}
        name={name}
        value={type === "file" ? undefined : form[name] ?? ""}
        onChange={handleChange}
        placeholder={placeholder}
        required={required}
      />
    </div>
  );
}

// Select Component
function Select({ form, handleChange, label, name, options, required = false }) {
  return (
    <div className="form-group">
      <label htmlFor={name}>
        {label} {required && <span>*</span>}
      </label>

      <select
        id={name}
        name={name}
        value={form[name] ?? ""}
        onChange={handleChange}
        required={required}
      >
        <option value="">चुनें</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

// TextArea Component
function TextArea({ form, handleChange, label, name, placeholder = "" }) {
  return (
    <div className="form-group full-width">
      <label htmlFor={name}>{label}</label>

      <textarea
        id={name}
        name={name}
        value={form[name] ?? ""}
        onChange={handleChange}
        placeholder={placeholder}
        rows={4}
      />
    </div>
  );
}

// Section Component
function Section({ title, children }) {
  return (
    <section className="registration-section">
      <h3>{title}</h3>
      <div className="form-grid">{children}</div>
    </section>
  );
}

function FamilyRegistration() {
  const [form, setForm] = useState(initialForm);
  const [showCardBenefits, setShowCardBenefits] = useState(false);
  const [submitted, setSubmitted] = useState(false);
const [registrationId, setRegistrationId] = useState("");
const [savedPhotoUrl, setSavedPhotoUrl] = useState("");
  const downloadBiodata = async () => {
    const card = document.getElementById("biodata-card");

    if (!card) {
      alert("परिचय पत्र उपलब्ध नहीं है।");
      return;
    }

    try {
      card.classList.add("exporting");

      // फोटो और हिंदी फॉन्ट पूरी तरह तैयार होने दें
      await Promise.all(
        Array.from(card.querySelectorAll("img")).map(async (img) => {
          if (!img.complete) {
            await new Promise((resolve) => {
              img.onload = resolve;
              img.onerror = resolve;
            });
          }
          if (img.decode) {
            await img.decode().catch(() => {});
          }
        })
      );

      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      // कार्ड की पूरी वास्तविक लंबाई-कौड़ाई लें ताकि नीचे का भाग न कटे
      const cardWidth = Math.ceil(card.scrollWidth);
      const cardHeight = Math.ceil(card.scrollHeight);

      const imageUrl = await toPng(card, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#250006",
        width: cardWidth,
        height: cardHeight,
        style: {
          width: `${cardWidth}px`,
          height: `${cardHeight}px`,
          maxWidth: "none",
          margin: "0",
          transform: "none",
        },
      });

      const link = document.createElement("a");
      link.download = `${form.fullName || "Parichay-Patra"}-${registrationId}.png`;
      link.href = imageUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();

      alert("आपका पूरा परिचय पत्र PNG में डाउनलोड हो गया है।");
    } catch (error) {
      console.error("Image Download Error:", error);
      alert("इमेज डाउनलोड नहीं हो पाई। कृपया दोबारा प्रयास करें।");
    } finally {
      card.classList.remove("exporting");
    }
  };

  const handleChange = (e) => {
    const { name, value, files, type } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "file" ? files?.[0] || null : value,
    }));

    setSubmitted(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.fullName.trim()) {
      alert("कृपया पूरा नाम भरें।");
      return;
    }

    if (!form.gender) {
      alert("कृपया लिंग चुनें।");
      return;
    }

    if (
      !form.age ||
      Number(form.age) < 18 ||
      Number(form.age) > 100
    ) {
      alert("कृपया 18 से 100 वर्ष के बीच सही उम्र भरें।");
      return;
    }

    if (!form.senderName.trim()) {
      alert("कृपया जानकारी भेजने वाले का नाम भरें।");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(form.senderMobile)) {
      alert("कृपया सही 10 अंकों का मोबाइल नंबर भरें।");
      return;
    }

    if (form.photo) {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ];

      if (!allowedTypes.includes(form.photo.type)) {
        alert("कृपया JPG, PNG या WebP फोटो चुनें।");
        return;
      }

      if (form.photo.size > 5 * 1024 * 1024) {
        alert("फोटो का आकार 5 MB से कम होना चाहिए।");
        return;
      }
    }

    try {
        if (!auth.currentUser) {
  await signInAnonymously(auth);
}
let photoUrl = "";

if (form.photo) {
  const extension =
    form.photo.type === "image/png" ? "png" :
    form.photo.type === "image/webp" ? "webp" : "jpg";

  const filePath = `familyRegistrations/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("bhopal-member-photos")
    .upload(filePath, form.photo, {
      contentType: form.photo.type,
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage
    .from("bhopal-member-photos")
    .getPublicUrl(filePath);

  photoUrl = data.publicUrl;
}
  const registrationRef = ref(db, "familyRegistrations");
  const newRegistrationRef = push(registrationRef);

  const registrationData = {
    ...form,
     photo: photoUrl,
    createdAt: new Date().toISOString(),
  };

await set(newRegistrationRef, registrationData);
setSavedPhotoUrl(photoUrl);
setRegistrationId(newRegistrationRef.key);

alert("वैवाहिक बायोडाटा सफलतापूर्वक सेव हो गया।");
setSubmitted(true);

} catch (error) {
  console.error("Firebase Save Error:", error);
  alert("जानकारी सेव नहीं हुई। कृपया दोबारा प्रयास करें।");
}
  };

  if (submitted) {
    const biodataFields = [
      ["नाम", form.fullName],
      ["पिता का नाम", form.fatherName],
      ["माता का नाम", form.motherName],
      ["जन्म स्थान", form.birthPlace],
      ["जन्म दिनांक", form.dateOfBirth],
      ["जन्म समय", form.birthTime],
      ["आयु", form.age ? `${form.age} वर्ष` : ""],
      ["कद", form.height],
      ["शिक्षा", form.education],
      ["व्यवसाय", form.occupation],
      ["आय", form.income ? `${form.income} (${form.incomeType})` : ""],
      ["गोत्र", form.gotra],
      ["मामा गोत्र", form.mamaGotra],
      ["मांगलिक स्थिति", form.manglikStatus],
      ["वैवाहिक स्थिति", form.maritalStatus],
      ["स्वर्णकार वर्ग", form.swarnkarClass],
      ["पारिवारिक स्थिति", form.familyStatus],
      ["भाई-बहन", form.siblings],
      ["निवास", [form.city, form.district, form.state].filter(Boolean).join(", ")],
      ["प्राथमिकता", form.priority],
      ["जीवनसाथी से अपेक्षाएँ", form.expectations],
    ].filter(([, value]) => value);

    const shareText = [
      "श्री हरि सर्व स्वर्णकार समाज विवाह मंच",
      "वैवाहिक बायोडाटा परिचय पत्र परिचय पत्र",
      `नाम: ${form.fullName}`,
      `पंजीकरण ID: ${registrationId}`,
      `शिक्षा: ${form.education}`,
      `व्यवसाय: ${form.occupation}`,
      `गोत्र: ${form.gotra}`,
      `संपर्क: ${form.senderMobile}`,
    ].join("\n");

    return (
      <div className="family-registration-page success-page">
        <div className="biodata-card" id="biodata-card">
          <header className="biodata-header">

  <div className="biodata-side-image">
    <img src={shriNarayan} alt="श्री नारायण" />
  </div>

  <div className="biodata-header-center">
    <div className="biodata-om">ॐ</div>

<div className="biodata-title-row">
  <span className="header-swastik">卐</span>

  <h1 className="biodata-main-title">
  श्री हरि सर्व स्वर्णकार समाज विवाह मंच
</h1>

  <span className="header-swastik">卐</span>
</div>
    <p>परिवार से परिवार तक, श्रेष्ठ रिश्तों का सेतु</p>

    <div className="biodata-heading">
      वैवाहिक बायोडाटा परिचय पत्र
    </div>

    <div className="biodata-id">
      ID : {registrationId}
    </div>
  </div>

  <div className="biodata-side-image">
    <img src={varVadhuMala} alt="वर-वधू वरमाला" />
  </div>

</header>

          <div className="biodata-content">
            <div className="biodata-details">
              {biodataFields.map(([label, value], index) => (
                <div className="biodata-row" key={label}>
                  <span className="biodata-number">{index + 1}</span>
                  <strong>{label}</strong>
                  <span className="biodata-value">{value}</span>
                </div>
              ))}
            </div>

            
<div className="biodata-photo-section">
  {savedPhotoUrl ? (
    <div className="biodata-photo-frame">
      <img
        src={savedPhotoUrl}
        alt={form.fullName}
        className="biodata-photo"
        crossOrigin="anonymous"
      />
    </div>
  ) : (
    <div className="biodata-no-photo">
      फोटो उपलब्ध नहीं
    </div>
  )}

  

              <h2>{form.fullName}</h2>

              <div className="biodata-contact">
                <h3>संपर्क विवरण</h3>
                <p>{form.senderName}</p>
                <p>{form.senderMobile}</p>
                {form.senderRelation && <p>रिश्ता: {form.senderRelation}</p>}
              </div>
            </div>
          </div>

          <footer className="biodata-footer">
            <p>
              पता: {[form.city, form.district, form.state]
                .filter(Boolean)
                .join(", ")}
            </p>
            <p>
              प्रोफाइल में दी गई जानकारी को रिश्ता तय करने से पहले
              स्वयं सत्यापित कर लें।
            </p>
          </footer>
        </div>

        <div className="biodata-actions">
          <button onClick={downloadBiodata}>
  📥 परिचय पत्र फोटो डाउनलोड करें
</button>

          <button
            onClick={() =>
              window.open(
                `https://wa.me/?text=${encodeURIComponent(shareText)}`,
                "_blank"
              )
            }
          >
            WhatsApp पर जानकारी शेयर करें
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="family-registration-page">
      <div className="registration-container">

        <div className="registration-heading">
          <h1>वैवाहिक बायोडाटा पंजीकरण</h1>
          <p>
            श्री हरि सर्व स्वर्णकार समाज विवाह मंच में
            आपका स्वागत है।
          </p>
        </div>

        <form onSubmit={handleSubmit}>

{/* DIGITAL SEVA CARD OPTIONS */}
<div className="digital-card-options">

  {/* CARD APPLICATION BOX */}
  <div className="digital-card-box application-box">
    <div className="digital-card-icon"></div>
    <h2>डिजिटल सेवा कार्ड बनाएँ</h2>
    <img
  src={digitalSevaCardPreview}
  alt="अखण्ड भारतीय स्वर्णकार सामाजिक संस्था डिजिटल सेवा कार्ड"
  className="digital-card-preview-image"
/>
    <span className="optional-tag">वैकल्पिक सुविधा</span>
    <p>
  एक डिजिटल पहचान, समाज की एकता का मजबूत सूत्र!
  आइए, डिजिटल सेवा कार्ड के माध्यम से सम्पूर्ण
  स्वर्णकार समाज को एक सूत्र में जोड़ें।
</p>

    <a
      href="https://swarnkarsamaj.zoryvaenergy.in/institution-register"
      target="_blank"
      rel="noopener noreferrer"
      className="digital-card-btn"
    >
      संस्था से जुड़ें एवं पंजीकरण करें →
    </a>
  </div>

  {/* CARD BENEFITS BOX */}
  <div className="digital-card-box benefits-box">
    <div className="digital-card-icon"></div>
    <h2>डिजिटल सेवा कार्ड के फायदे</h2>
    <img
  src={digitalSevaCardPreview}
  alt="अखण्ड भारतीय स्वर्णकार सामाजिक संस्था डिजिटल सेवा कार्ड"
  className="digital-card-preview-image"
/>
    <p>
      डिजिटल सदस्यता, संस्था से जुड़ाव और समाज की
      विभिन्न सेवाओं एवं सुविधाओं की जानकारी प्राप्त करें।
    </p>

    <button
      type="button"
      className="digital-card-btn"
      onClick={() => setShowCardBenefits(!showCardBenefits)}
    >
      {showCardBenefits ? "जानकारी बंद करें ↑" : "कार्ड के फायदे जानें →"}
    </button>

    
{showCardBenefits && (
  <div className="card-benefits-fullpage">

    <div className="benefits-page-header">
      <h1>🌹 हमारा संकल्प 🌹</h1>
      <h2>एक संगठित, आत्मनिर्भर, समृद्ध और संस्कारवान स्वर्णकार समाज</h2>
      <h3>अखण्ड भारतीय स्वर्णकार सामाजिक संस्था</h3>
      <p>सम्पूर्ण भारतीय स्वर्णकार समाज उत्थान मिशन</p>
    </div>

    <div className="benefits-page-content">
      <h2>हमारे प्रमुख प्रोजेक्ट एवं कार्यक्षेत्र</h2>

      <div className="benefit-item">
        <h3>🏪 1. समाज सूत्र</h3>
        <p>अपने समाज के उत्पाद, दुकानें, सेवाएँ और अपना डिजिटल बाजार।</p>
      </div>

      <div className="benefit-item">
        <h3>☀️ 2. ZORYVA ENERGY</h3>
        <p>सोलर ऊर्जा, व्यवसाय, प्रशिक्षण और रोजगार के अवसर।</p>
      </div>

      <div className="benefit-item">
        <h3>🌐 3. ZORY GLOBAL</h3>
        <p>डिजिटल तकनीक, नवाचार और व्यावसायिक विस्तार।</p>
      </div>

      <div className="benefit-item">
        <h3>🤝 4. ZORY SOCIAL</h3>
        <p>समाज का अपना डिजिटल संपर्क, संवाद और सहयोग मंच।</p>
      </div>

      <div className="benefit-item">
        <h3>💍 5. परिवार एवं वैवाहिक परिचय</h3>
        <p>बेटियों एवं बेटों के लिए व्यवस्थित वैवाहिक परिचय और बायोडाटा सुविधा।</p>
      </div>

      <div className="benefit-item">
        <h3>🎓 6. शिक्षा एवं आत्मनिर्भरता</h3>
        <p>शिक्षा, छात्रवृत्ति, कौशल प्रशिक्षण, महिला सशक्तिकरण और रोजगार।</p>
      </div>

      <div className="benefit-item">
        <h3>❤️ 7. सामाजिक सहयोग</h3>
        <p>स्वास्थ्य जागरूकता, जरूरतमंद परिवारों की सहायता और स्वयंसेवक नेटवर्क।</p>
      </div>

      <div className="benefits-page-footer">
        <h2>अपने लोग • अपने उत्पाद • अपनी सेवाएँ</h2>
        <h2>अपना बाजार • अपना साझा भविष्य</h2>
        <h3>एक समाज • एक आवाज • एक लक्ष्य</h3>
        <p>✨ सेवा • संगठन • समृद्धि ✨</p>
      </div>
    </div>

    <button
      type="button"
      className="benefits-back-btn"
      onClick={() => setShowCardBenefits(false)}
    >
      ← वापस पंजीकरण पेज पर जाएँ
    </button>

  </div>
)}

  </div>

</div>

          <Section title="फोटो एवं व्यक्तिगत परिचय">
            <div className="form-group full-width">
              <label htmlFor="photo">अपनी फोटो चुनें</label>

              <input
                id="photo"
                type="file"
                name="photo"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleChange}
              />

              <small>JPG, PNG या WebP • अधिकतम 5 MB</small>
            </div>

            <Input form={form} handleChange={handleChange} label="पूरा नाम" name="fullName" placeholder="पूरा नाम लिखें" required />

            <Select form={form} handleChange={handleChange} label="लिंग" name="gender" options={["पुरुष", "महिला", "अन्य"]} required />

            <Input form={form} handleChange={handleChange} label="जन्म तिथि" name="dateOfBirth" type="date" />

            <Input form={form} handleChange={handleChange} label="जन्म समय" name="birthTime" type="time" />

            <Input form={form} handleChange={handleChange} label="जन्म स्थान" name="birthPlace" />

            <Input form={form} handleChange={handleChange} label="उम्र (वर्ष)" name="age" type="number" placeholder="उम्र लिखें" required />

            <Input form={form} handleChange={handleChange} label="कद" name="height" placeholder="जैसे 5 फीट 5 इंच" />

            <Select form={form} handleChange={handleChange} label="रंग" name="complexion" options={["गोरा", "गेहुँआ", "सांवला", "अन्य"]} />

            <Select form={form} handleChange={handleChange} label="ब्लड ग्रुप" name="bloodGroup" options={["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]} />

            <Select form={form} handleChange={handleChange} label="वैवाहिक स्थिति" name="maritalStatus" options={["अविवाहित", "तलाकशुदा", "विधवा", "विधुर"]} />
          </Section>

          <Section title="शिक्षा एवं व्यवसाय">
            <Input form={form} handleChange={handleChange} label="शिक्षा" name="education" placeholder="जैसे कक्षा 8 उत्तीर्ण" />

            <Input form={form} handleChange={handleChange} label="व्यवसाय" name="occupation" placeholder="व्यवसाय और कार्यस्थल लिखें" />

            <Input form={form} handleChange={handleChange} label="आय" name="income" placeholder="जैसे ₹25,000" />

            <Select form={form} handleChange={handleChange} label="आय का प्रकार" name="incomeType" options={["मासिक", "वार्षिक"]} />
          </Section>

          <Section title="पिता एवं माता की जानकारी">
            <Input form={form} handleChange={handleChange} label="पिता का नाम" name="fatherName" placeholder="स्वर्गीय होने पर 'स्व.' लिखें" />

            <Input form={form} handleChange={handleChange} label="पिता का व्यवसाय" name="fatherOccupation" />

            <Input form={form} handleChange={handleChange} label="माता का नाम" name="motherName" />

            <Input form={form} handleChange={handleChange} label="माता का व्यवसाय" name="motherOccupation" placeholder="जैसे घरेलू कार्य" />
          </Section>

          <Section title="गोत्र एवं सामाजिक जानकारी">
            <Input form={form} handleChange={handleChange} label="गोत्र" name="gotra" />

            <Input form={form} handleChange={handleChange} label="मामा गोत्र" name="mamaGotra" />

            <Input form={form} handleChange={handleChange} label="स्वर्णकार वर्ग" name="swarnkarClass" placeholder="अपना वर्ग लिखें" />

            <Select form={form} handleChange={handleChange} label="मांगलिक स्थिति" name="manglikStatus" options={["मांगलिक", "गैर मांगलिक", "आंशिक मांगलिक", "जानकारी नहीं"]} />

            <Select form={form} handleChange={handleChange} label="पारिवारिक स्थिति" name="familyStatus" options={["संयुक्त परिवार", "एकल परिवार", "अन्य"]} />
          </Section>

          <Section title="भाई-बहन की जानकारी">
            <TextArea
              form={form}
              handleChange={handleChange}
              label="भाई-बहनों की जानकारी"
              name="siblings"
              placeholder="भाई-बहनों के नाम, संख्या, वैवाहिक स्थिति एवं अन्य जानकारी लिखें..."
            />
          </Section>

          <Section title="निवास एवं संपर्क जानकारी">
            <Input form={form} handleChange={handleChange} label="शहर / गाँव" name="city" />

            <Input form={form} handleChange={handleChange} label="जिला" name="district" />

            <Input form={form} handleChange={handleChange} label="राज्य" name="state" />

            <TextArea
              form={form}
              handleChange={handleChange}
              label="पूरा पता"
              name="fullAddress"
            />
          </Section>

          <Section title="जीवनसाथी की प्राथमिकता">
            <Input form={form} handleChange={handleChange} label="प्राथमिकता" name="priority" placeholder="जैसे सब मान्य" />

            <TextArea
              form={form}
              handleChange={handleChange}
              label="जीवनसाथी से अपेक्षाएँ"
              name="expectations"
              placeholder="अपनी अपेक्षाएँ लिखें..."
            />
          </Section>

          <Section title="जानकारी भेजने वाले का विवरण">
            <Input form={form} handleChange={handleChange} label="जानकारी देने वाले का नाम" name="senderName" required />

            <Select
              form={form}
              handleChange={handleChange}
              label="रिश्ता"
              name="senderRelation"
              options={[
                "स्वयं",
                "पिता",
                "माता",
                "भाई",
                "बहन",
                "पुत्र",
                "पुत्री",
                "पति",
                "पत्नी",
                "अन्य अभिभावक",
              ]}
            />

            <Input
              form={form}
              handleChange={handleChange}
              label="प्रेषक का मोबाइल नंबर"
              name="senderMobile"
              type="tel"
              placeholder="10 अंकों का मोबाइल नंबर"
              required
            />
          </Section>

          <button type="submit" className="primary-btn">
            पंजीकरण जानकारी जमा करें
          </button>

          {submitted && (
            <p className="success-message">
              परिवार की जानकारी Firebase में सफलतापूर्वक सेव हो गई है।
            </p>
          )}

        </form>
      </div>
    </div>
  );
}

export default FamilyRegistration;
