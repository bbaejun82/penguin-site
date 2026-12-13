import { ArrowLeft, GripVertical, ImagePlus, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { FormEvent, useState } from "react";
import { ClassItem, ClassSegment, loadClasses, newClassId, saveClasses } from "@/data/classes";
import { loadSiteSettings, saveSiteSettings, SiteSettings } from "@/data/site";

const segments: ClassSegment[] = ["취미", "키즈", "단체", "기념일"];
const emptyForm = { title: "", subtitle: "", tags: ["취미"] as ClassSegment[], duration: "", age: "15세 이상", price: "", description: "", images: "" };
type FormState = typeof emptyForm;
function toForm(item: ClassItem): FormState { return { title: item.title, subtitle: item.subtitle ?? "", tags: item.tags, duration: item.duration, age: item.age, price: item.price, description: item.description, images: item.images.join("\n") }; }

export default function Admin() {
  const [classes, setClasses] = useState<ClassItem[]>(() => loadClasses());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [savedMessage, setSavedMessage] = useState("");
  const [uploadMessage, setUploadMessage] = useState("");
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [site, setSite] = useState<SiteSettings>(() => loadSiteSettings());
  const [siteMessage, setSiteMessage] = useState("");
  const updateForm = (key: keyof FormState, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const updateSite = (key: keyof SiteSettings, value: string | string[]) => setSite((current) => ({ ...current, [key]: value }));

  const startNew = () => { setEditingId(null); setForm(emptyForm); setSavedMessage(""); setUploadMessage(""); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const startEdit = (item: ClassItem) => { setEditingId(item.id); setForm(toForm(item)); setSavedMessage(""); setUploadMessage(""); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const toggleTag = (tag: ClassSegment) => setForm((current) => ({ ...current, tags: current.tags.includes(tag) ? current.tags.filter((item) => item !== tag) : [...current.tags, tag] }));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.title.trim() || !form.description.trim() || form.tags.length === 0) return;
    const nextItem: ClassItem = { id: editingId ?? newClassId(), title: form.title.trim(), subtitle: form.subtitle.trim(), tags: form.tags, duration: form.duration.trim() || "별도 문의", age: form.age.trim() || "전 연령", price: form.price.trim() || "별도 문의", description: form.description.trim(), images: form.images.split("\n").map((image) => image.trim()).filter(Boolean) };
    const nextClasses = editingId ? classes.map((item) => item.id === editingId ? nextItem : item) : [...classes, nextItem];
    const saved = saveClasses(nextClasses); setClasses(nextClasses);
    if (!saved) { setSavedMessage("저장 공간이 부족해요. 사진을 줄이거나 일부 사진을 삭제한 뒤 다시 저장해주세요."); return; }
    setEditingId(nextItem.id); setForm(toForm(nextItem)); setSavedMessage("저장했어요. 메인 메뉴에 바로 반영됩니다.");
  };

  const compressImage = (file: File) => new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onerror = reject; reader.onload = () => { const image = new Image(); image.onerror = reject; image.onload = () => { const maxSize = 1200; const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight)); const canvas = document.createElement("canvas"); canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale)); const context = canvas.getContext("2d"); if (!context) return reject(new Error("Canvas unavailable")); context.drawImage(image, 0, 0, canvas.width, canvas.height); resolve(canvas.toDataURL("image/webp", 0.68)); }; image.src = String(reader.result); }; reader.readAsDataURL(file); });
  const handleImageUpload = (files: FileList | null) => { if (!files?.length) return; const selectedFiles = Array.from(files).filter((file) => file.type.startsWith("image/")); if (!selectedFiles.length) return; Promise.all(selectedFiles.map(compressImage)).then((images) => { updateForm("images", [form.images, ...images].filter(Boolean).join("\n")); setUploadMessage(`${images.length}장의 사진을 추가했어요. 저장 버튼을 눌러 반영하세요.`); }).catch(() => setUploadMessage("사진을 읽지 못했어요. 다시 시도해주세요.")); };
  const handleRentalUpload = (files: FileList | null) => { if (!files?.length) return; const selectedFiles = Array.from(files).filter((file) => file.type.startsWith("image/")); Promise.all(selectedFiles.map(compressImage)).then((images) => { updateSite("rentalImages", [...site.rentalImages, ...images]); setSiteMessage(`${images.length}장의 공간 사진을 추가했습니다. 아래 저장 버튼을 눌러주세요.`); }).catch(() => setSiteMessage("공간 사진을 읽지 못했어요.")); };
  const saveSite = (event: FormEvent) => { event.preventDefault(); const saved = saveSiteSettings(site); setSiteMessage(saved ? "사이트 설정을 저장했어요. 각 페이지에 바로 반영됩니다." : "저장 공간이 부족해요. 공간 사진을 줄인 뒤 다시 저장해주세요."); };

  const removeClass = (id: string) => { const nextClasses = classes.filter((item) => item.id !== id); setClasses(nextClasses); saveClasses(nextClasses); if (editingId === id) startNew(); };
  const reorderClasses = (targetId: string) => { if (!draggedId || draggedId === targetId) return; const nextClasses = [...classes]; const from = nextClasses.findIndex((item) => item.id === draggedId); const to = nextClasses.findIndex((item) => item.id === targetId); if (from < 0 || to < 0) return; const [moved] = nextClasses.splice(from, 1); nextClasses.splice(to, 0, moved); setClasses(nextClasses); saveClasses(nextClasses); setSavedMessage("표시 순서를 저장했어요."); setDraggedId(null); };
  const resetClasses = () => { if (!window.confirm("샘플 수업으로 되돌릴까요? 현재 입력한 내용은 사라집니다.")) return; window.localStorage.removeItem("oven-and-crumb-classes"); setClasses(loadClasses()); startNew(); };

  return <div className="admin-page">
    <header className="admin-header"><div className="page-container admin-header-inner"><a className="admin-back" href="/"><ArrowLeft size={16} /> 메인 메뉴</a><span className="admin-title">ADMIN · CLASS MENU</span><a className="admin-brand" href="/">펭귄키친</a></div></header>
    <main className="page-container admin-layout">
      <section className="admin-intro"><p className="heading-kicker">CLASS MENU MANAGER</p><h1>수업 품목 관리</h1><p>수업을 추가하거나 기존 내용을 수정해보세요.<br />저장하면 메인 메뉴에 바로 반영됩니다.</p><small className="storage-note">현재 브라우저에 저장되는 관리자 화면입니다.</small></section>
      <form className="site-editor admin-form" onSubmit={saveSite}><div className="admin-form-heading"><div><span>SITE CONTENT</span><h2>사이트 전체 설정</h2></div></div><div className="form-two-col"><label>브랜드명<input value={site.brandKo} onChange={(e) => updateSite("brandKo", e.target.value)} /></label><label>영문 브랜드명<input value={site.brandEn} onChange={(e) => updateSite("brandEn", e.target.value)} /></label></div><label>브랜드 로고 이미지 주소 <small className="field-help">비워두면 기본 아이콘이 표시됩니다.</small><input value={site.brandLogo} onChange={(e) => updateSite("brandLogo", e.target.value)} placeholder="https://.../logo.png" /></label><div className="form-two-col"><label>수업 페이지 영어 줄<input value={site.menuEyebrow} onChange={(e) => updateSite("menuEyebrow", e.target.value)} /></label><label>수업 페이지 큰 제목<input value={site.menuTitle} onChange={(e) => updateSite("menuTitle", e.target.value)} /></label></div><label>수업 페이지 설명<input value={site.menuIntro} onChange={(e) => updateSite("menuIntro", e.target.value)} /></label><div className="form-two-col"><label>대여 페이지 영어 줄<input value={site.rentalEyebrow} onChange={(e) => updateSite("rentalEyebrow", e.target.value)} /></label><label>대여 페이지 제목<input value={site.rentalTitle} onChange={(e) => updateSite("rentalTitle", e.target.value)} /></label></div><label>대여 페이지 소개<input value={site.rentalIntro} onChange={(e) => updateSite("rentalIntro", e.target.value)} /></label><label>공간 설명<textarea rows={3} value={site.rentalDescription} onChange={(e) => updateSite("rentalDescription", e.target.value)} /></label><label>대여 시간 옵션 <small className="field-help">쉼표로 구분</small><input value={site.rentalDurations.join(", ")} onChange={(e) => updateSite("rentalDurations", e.target.value.split(",").map((v) => v.trim()).filter(Boolean))} /></label><label><span className="label-with-icon"><ImagePlus size={15} /> 공방 공간 사진 <small>{site.rentalImages.length}장 · 여러 장 선택 가능</small></span><input type="file" accept="image/*" multiple onChange={(e) => handleRentalUpload(e.target.files)} /></label><label>위치 페이지 영어 줄<input value={site.locationEyebrow} onChange={(e) => updateSite("locationEyebrow", e.target.value)} /></label><div className="form-two-col"><label>위치 페이지 제목<input value={site.locationTitle} onChange={(e) => updateSite("locationTitle", e.target.value)} /></label><label>위치 페이지 설명<input value={site.locationIntro} onChange={(e) => updateSite("locationIntro", e.target.value)} /></label></div><label>주소<input value={site.address} onChange={(e) => updateSite("address", e.target.value)} /></label><div className="form-two-col"><label>운영 시간<input value={site.hours} onChange={(e) => updateSite("hours", e.target.value)} /></label><label>문의 이메일<input value={site.contact} onChange={(e) => updateSite("contact", e.target.value)} /></label></div><label>위치 안내 문구<textarea rows={2} value={site.mapNote} onChange={(e) => updateSite("mapNote", e.target.value)} /></label><button className="admin-save" type="submit"><Save size={16} /> 사이트 설정 저장</button>{siteMessage && <p className="saved-message">{siteMessage}</p>}</form>
      <div className="admin-grid">
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="admin-form-heading"><div><span>{editingId ? "EDIT CLASS" : "NEW CLASS"}</span><h2>{editingId ? "수업 수정하기" : "새 수업 추가"}</h2></div>{editingId && <button type="button" className="cancel-edit" onClick={startNew}><X size={15} /> 새로 입력</button>}</div>
          <label>수업명<input value={form.title} onChange={(event) => updateForm("title", event.target.value)} placeholder="예: 주말 브리오슈" required /></label>
          <label>소제목 <small className="field-help">품목명 아래에 작게 표시됩니다. 비워둘 수 있어요.</small><input value={form.subtitle} onChange={(event) => updateForm("subtitle", event.target.value)} placeholder="예: 마들렌 3종 · 초코, 레몬, 얼그레이" /></label>
          <fieldset className="tag-field"><legend>연관 태그 <small>여러 개 선택 가능</small></legend><div className="tag-options">{segments.map((tag) => <button type="button" key={tag} className={form.tags.includes(tag) ? "selected" : ""} onClick={() => toggleTag(tag)} aria-pressed={form.tags.includes(tag)}>{form.tags.includes(tag) ? "✓ " : ""}{tag}</button>)}</div></fieldset>
          <div className="form-two-col"><label>권장 연령<input value={form.age} onChange={(event) => updateForm("age", event.target.value)} placeholder="예: 15세 이상" /></label><label>소요 시간<input value={form.duration} onChange={(event) => updateForm("duration", event.target.value)} placeholder="예: 2시간 30분" /></label></div>
          <label>수강료<input value={form.price} onChange={(event) => updateForm("price", event.target.value)} placeholder="예: 78,000원" /></label>
          <label>소개글<textarea value={form.description} onChange={(event) => updateForm("description", event.target.value)} placeholder="수업을 간단하게 소개해주세요." rows={4} required /></label>
          <label><span className="label-with-icon"><ImagePlus size={15} /> 사진 주소 <small>한 줄에 하나씩 입력</small></span><textarea value={form.images} onChange={(event) => updateForm("images", event.target.value)} placeholder="https://이미지주소-1.jpg\nhttps://이미지주소-2.jpg" rows={3} /></label>
          <label className="upload-box"><span className="label-with-icon"><ImagePlus size={15} /> 사진 파일 업로드 <small>여러 장 선택 가능</small></span><input type="file" accept="image/*" multiple onChange={(event) => handleImageUpload(event.target.files)} />{uploadMessage && <small className="upload-message">{uploadMessage}</small>}</label>
          <button className="admin-save" type="submit"><Save size={16} /> {editingId ? "수업 내용 저장" : "수업 추가하기"}</button>{savedMessage && <p className="saved-message">{savedMessage}</p>}
        </form>
        <section className="admin-list"><div className="admin-list-heading"><div><span>YOUR CLASSES</span><h2>등록된 수업 <em>{classes.length}</em></h2><small className="drag-help">☷ 항목을 드래그해 표시 순서를 바꿀 수 있어요.</small></div><button className="new-class-button" onClick={startNew}><Plus size={16} /> 새 수업</button></div><div className="admin-class-items">{classes.map((item) => <article className={`admin-class-row ${editingId === item.id ? "selected" : ""} ${draggedId === item.id ? "dragging" : ""}`} key={item.id} draggable onDragStart={() => setDraggedId(item.id)} onDragOver={(event) => event.preventDefault()} onDrop={() => reorderClasses(item.id)} onDragEnd={() => setDraggedId(null)}><span className="drag-handle" title="드래그해서 순서 변경"><GripVertical size={16} /></span><div className="admin-class-thumb">{item.images[0] ? <img src={item.images[0]} alt="" /> : <span>NO IMAGE</span>}</div><div className="admin-class-row-copy"><span>{item.tags.join(" · ")}</span><strong>{item.title}</strong><small>{item.duration} · {item.price}</small></div><div className="admin-row-actions"><button onClick={() => startEdit(item)} aria-label={`${item.title} 수정`}><Pencil size={15} /></button><button onClick={() => removeClass(item.id)} aria-label={`${item.title} 삭제`}><Trash2 size={15} /></button></div></article>)}</div><button className="reset-classes" onClick={resetClasses}>샘플 수업으로 되돌리기</button></section>
      </div>
    </main>
  </div>;
}
