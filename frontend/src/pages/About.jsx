import React from 'react';
import { Info } from 'lucide-react';

function About() {
  return (
    <div className="page-container page-container-narrow">
      <div className="tool-page-header">
        <h1 className="tool-page-title"><Info size={26} color="#38bdf8" /> 노무체크 AI 소개</h1>
        <p className="tool-page-desc">
          노무체크 AI는 5인 이상 50인 미만 사업장의 대표·HR담당자를 위한 노무관리 서비스입니다.
        </p>
      </div>

      <section className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', lineHeight: 1.7, color: '#cbd5e1', fontSize: '0.9rem' }}>
        <div>
          <h3 style={{ color: '#f8fafc', fontSize: '1rem', marginBottom: '0.5rem' }}>제공하는 기능</h3>
          <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
            <li>회사·직원 관리, 급여명세서 생성 및 카카오톡 발송</li>
            <li>근태관리</li>
            <li>AI 근로계약서 분석</li>
            <li>노무 자가진단 리포트 생성</li>
          </ul>
        </div>

        <div>
          <h3 style={{ color: '#f8fafc', fontSize: '1rem', marginBottom: '0.5rem' }}>데이터 보안</h3>
          <p style={{ margin: 0 }}>
            급여 등 민감정보는 Supabase 기반 멀티테넌시와 RLS(Row-Level Security), AES-256 암호화로 보호합니다.
            AI 엔진은 로컬(자체 서버) 또는 클라우드 중 선택해 운영할 수 있어 민감정보 유출 우려를 줄입니다.
          </p>
        </div>

        <div>
          <h3 style={{ color: '#f8fafc', fontSize: '1rem', marginBottom: '0.5rem' }}>문의</h3>
          <p style={{ margin: 0 }}>
            서비스 관련 문의사항은 <a href="/contact" style={{ color: '#38bdf8' }}>1:1 노무상담 및 문의</a> 페이지를 이용해 주세요.
          </p>
        </div>
      </section>
    </div>
  );
}

export default About;
