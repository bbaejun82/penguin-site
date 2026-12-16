import { CalendarDays, CarFront, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { loadSiteSettings } from "@/data/site";
import ContactLinks from "@/components/ContactLinks";
import BrandMark from "@/components/BrandMark";
import { fetchContent } from "@/data/remote";

const NAVER_MAP_CLIENT_ID = "el7378wbz0";
const MAP_LAT = 37.557965;
const MAP_LNG = 126.830662;

export default function Location() {
  const [site, setSite] = useState(loadSiteSettings);
  const mapElement = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchContent().then((content) => setSite(content.site)).catch(() => undefined);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const initializeMap = () => {
      const naver = (window as any).naver;
      if (cancelled || !mapElement.current || !naver?.maps) return;
      const position = new naver.maps.LatLng(MAP_LAT, MAP_LNG);
      const map = new naver.maps.Map(mapElement.current, {
        center: position,
        zoom: 17,
        minZoom: 7,
        maxZoom: 20,
        zoomControl: true,
        zoomControlOptions: { position: naver.maps.Position.TOP_RIGHT },
        mapDataControl: false,
        scaleControl: false,
      });
      const marker = new naver.maps.Marker({
        position,
        map,
        title: "펭귄키친 · 이너매스 마곡2 322호",
      });
      const infoWindow = new naver.maps.InfoWindow({
        content: '<div style="padding:12px 16px;min-width:150px;font-family:Arial,sans-serif;line-height:1.5;"><strong style="font-size:14px;color:#302a25;">펭귄키친</strong><br/><span style="font-size:12px;color:#7b7167;">이너매스 마곡2 · 322호</span></div>',
        borderWidth: 0,
        backgroundColor: "#fffdf9",
        anchorSize: new naver.maps.Size(12, 12),
      });
      infoWindow.open(map, marker);
    };

    const existing = document.getElementById("naver-maps-sdk") as HTMLScriptElement | null;
    if ((window as any).naver?.maps) {
      initializeMap();
    } else if (existing) {
      existing.addEventListener("load", initializeMap, { once: true });
    } else {
      const script = document.createElement("script");
      script.id = "naver-maps-sdk";
      script.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${NAVER_MAP_CLIENT_ID}`;
      script.async = true;
      script.onload = initializeMap;
      script.onerror = () => {
        if (mapElement.current) mapElement.current.innerHTML = '<div class="location-map-error">지도를 불러오지 못했습니다. 네이버 클라우드 콘솔의 Web 서비스 URL 설정을 확인해 주세요.</div>';
      };
      document.head.appendChild(script);
    }
    return () => { cancelled = true; };
  }, []);

  return <div className="content-page"><header className="simple-header"><div className="page-container header-inner"><BrandMark brandKo={site.brandKo} brandEn={site.brandEn} brandLogo={site.brandLogo} /><div className="header-contact-group"><a className="admin-link" href="/admin">관리자</a><ContactLinks kakaoChannelUrl={site.kakaoChannelUrl} phone={site.phone} sms={site.sms} inquiryMessageTemplate={site.inquiryMessageTemplate} instagramUrl={site.instagramUrl} naverBlogUrl={site.naverBlogUrl} /></div></div></header><main className="page-container"><section className="menu-heading content-heading"><p className="heading-kicker">{site.locationEyebrow}</p><h1>{site.locationTitle}</h1><p>{site.locationIntro}</p></section><section className="page-tabs" aria-label="페이지 이동"><a href="/">수업 품목</a><a href="/rental">공방 대여</a><a className="active" href="/location">위치 안내</a></section><section className="location-grid"><div className="location-map location-live-map"><div ref={mapElement} className="naver-map-canvas" aria-label="펭귄키친 위치 네이버 지도" /><div className="location-map-caption"><MapPin size={15} /><span>펭귄키친 · 이너매스 마곡2 322호</span></div></div><div className="location-info"><div className="section-mini-title">{site.locationVisitEyebrow}</div><h2>{site.locationVisitTitle.split(/\\r?\\n/).map((line, index) => <span key={index}>{index > 0 && <br />}{index === 1 ? <em>{line}</em> : line}</span>)}</h2><p>{site.mapNote}</p><div className="location-details"><div><MapPin size={17} /><span><small>주소</small>{site.address}</span></div><div><CalendarDays size={17} /><span><small>운영 시간</small>{site.hours}</span></div><div><CarFront size={17} /><span><small>주차 안내</small>{site.parkingInfo}</span></div><div><MapPin size={17} /><span><small>상세 위치</small>이너매스 마곡2 322호</span></div></div></div></section></main><footer className="simple-footer"><div className="page-container footer-inner"><BrandMark brandKo={site.brandKo} brandEn={site.brandEn} brandLogo={site.brandLogo} /></div></footer></div>;
}
