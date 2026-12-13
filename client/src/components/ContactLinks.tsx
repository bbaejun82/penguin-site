import { MessageCircle, Phone, Send } from "lucide-react";

type ContactLinksProps = {
  kakaoChannelUrl?: string;
  phone?: string;
  sms?: string;
};

export default function ContactLinks({ kakaoChannelUrl, phone, sms }: ContactLinksProps) {
  return <div className="contact-links" aria-label="문의 방법">
    {kakaoChannelUrl && <a className="contact-link kakao-link" href={kakaoChannelUrl} target="_blank" rel="noreferrer"><MessageCircle size={14} /> 카카오채널</a>}
    {phone && <a className="contact-link" href={`tel:${phone}`}><Phone size={14} /> 전화</a>}
    {sms && <a className="contact-link" href={`sms:${sms}`}><Send size={14} /> 문자</a>}
  </div>;
}
