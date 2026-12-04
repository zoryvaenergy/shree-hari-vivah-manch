import { useState } from "react";
import { ref, push, set } from "firebase/database";
import { db, auth } from "./firebase";
import { signInAnonymously } from "firebase/auth";
import { supabase } from "./supabase";
import "./FamilyRegistration.css";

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
  const [submitted, setSubmitted] = useState(false);
const [registrationId, setRegistrationId] = useState("");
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

setRegistrationId(newRegistrationRef.key);

alert("परिवार पंजीकरण सफलतापूर्वक सेव हो गया।");
setSubmitted(true);

} catch (error) {
  console.error("Firebase Save Error:", error);
  alert("जानकारी सेव नहीं हुई। कृपया दोबारा प्रयास करें।");
}
  };
if (submitted) {
  return (
    <div className="family-registration-page">
      <div className="registration-container">
        <div className="registration-heading">
          <h1>पंजीकरण सफल रहा!</h1>
          <p>श्री हरि सर्व स्वर्णकार समाज विवाह मंच</p>
        </div>

        <div className="success-message">
          परिवार की जानकारी सफलतापूर्वक Firebase में सेव हो गई है।
        </div>

        <h2>आपकी Family Registration ID</h2>
        <h3>{registrationId}</h3>

        <p>कृपया इस ID को भविष्य के लिए सुरक्षित रखें।</p>
      </div>
    </div>
  );
}
  return (
    <div className="family-registration-page">
      <div className="registration-container">

        <div className="registration-heading">
          <h1>परिवार पंजीकरण</h1>
          <p>
            श्री हरि सर्व स्वर्णकार समाज विवाह मंच में
            आपका स्वागत है।
          </p>
        </div>

        <form onSubmit={handleSubmit}>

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
