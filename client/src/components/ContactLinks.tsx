import { Instagram, MessageCircle, Phone, Send } from "lucide-react";

type ContactLinksProps = {
  kakaoChannelUrl?: string;
  phone?: string;
  sms?: string;
  inquiryMessageTemplate?: string;
  instagramUrl?: string;
  naverBlogUrl?: string;
};

function NaverBlogMark() {
  return <span className="naver-blog-mark" aria-hidden="true">N</span>;
}

export default function ContactLinks({ kakaoChannelUrl, phone, sms, inquiryMessageTemplate, instagramUrl, naverBlogUrl }: ContactLinksProps) {
  const smsBody = (inquiryMessageTemplate || "안녕하세요. '{수업명}' 수업 문의 드려요.\\n인원 :\\n희망 일자 :").replace(/\\{수업명\\}/g, "수업");
  const links = [
    { label: "카카오채널", value: kakaoChannelUrl, icon: <MessageCircle size={14} />, className: "kakao-link", href: kakaoChannelUrl || "/admin" },
    { label: "전화", value: phone, icon: <Phone size={14} />, className: "", href: phone ? `tel:${phone}` : "/admin" },
    { label: "문자", value: sms, icon: <Send size={14} />, className: "", href: sms ? "sms:" + sms + "?body=" + encodeURIComponent(smsBody) : "/admin" },
  ];
  const renderLink = (link: typeof links[number]) => <a key={link.label} className={`contact-link ${link.className} ${link.value ? "configured" : "unconfigured"}`} href={link.href} target={link.value && link.label === "카카오채널" ? "_blank" : undefined} rel={link.value && link.label === "카카오채널" ? "noreferrer" : undefined} title={link.value ? `${link.label}로 문의하기` : "관리자에서 연락처를 설정해주세요"}>{link.icon} {link.label}</a>;
  return <div className="contact-links" aria-label="문의 및 SNS">
    <div className="contact-primary-links" aria-label="문의 방법">
      {renderLink(links[0])}
      <div className="phone-sms-group">
        {renderLink(links[1])}
        {renderLink(links[2])}
        {(instagramUrl || naverBlogUrl) && <div className="social-links" aria-label="SNS 바로가기">
          {instagramUrl && <a href={instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="인스타그램 새 창으로 열기" title="인스타그램"><Instagram size={19} strokeWidth={2.1} /></a>}
          {naverBlogUrl && <a href={naverBlogUrl} target="_blank" rel="noopener noreferrer" aria-label="네이버 블로그 새 창으로 열기" title="네이버 블로그"><NaverBlogMark /></a>}
        </div>}
      </div>
    </div>
  </div>;
}
