import { MessageCircle, Phone, Send } from "lucide-react";

type ContactLinksProps = {
  kakaoChannelUrl?: string;
  phone?: string;
  sms?: string;
};

export default function ContactLinks({ kakaoChannelUrl, phone, sms }: ContactLinksProps) {
  const links = [
    { label: "카카오채널", value: kakaoChannelUrl, icon: <MessageCircle size={14} />, className: "kakao-link", href: kakaoChannelUrl || "/admin" },
    { label: "전화", value: phone, icon: <Phone size={14} />, className: "", href: phone ? `tel:${phone}` : "/admin" },
    { label: "문자", value: sms, icon: <Send size={14} />, className: "", href: sms ? `sms:${sms}` : "/admin" },
  ];
  return <div className="contact-links" aria-label="문의 방법">{links.map((link) => <a key={link.label} className={`contact-link ${link.className} ${link.value ? "configured" : "unconfigured"}`} href={link.href} target={link.value && link.label === "카카오채널" ? "_blank" : undefined} rel={link.value && link.label === "카카오채널" ? "noreferrer" : undefined} title={link.value ? `${link.label}로 문의하기` : "관리자에서 연락처를 설정해주세요"}>{link.icon} {link.label}</a>)}</div>;
}
