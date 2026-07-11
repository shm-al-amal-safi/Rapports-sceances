import React from 'react';

interface ReportData {
  title: string;
  dateTime: string;
  location: string;
  targetAudience: string;
  objective: string;
  methodology: string;
  participantsBoys: number;
  participantsGirls: number;
  leadersCount: number;
  evaluationPositive: string;
  evaluationNegative: string;
  recommendations: string;
  unitLogo?: string;
  logos?: string[];
}

interface ReportTemplateProps {
  data: ReportData;
  shmLogo?: string;
}

export default function ReportTemplate({ data, shmLogo }: ReportTemplateProps) {
  return (
    <div className="report-container" dir="rtl">
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .report-container {
          direction: rtl;
          font-family: 'Cairo', 'Amiri', sans-serif;
          background: white;
          padding: 40px;
          max-width: 900px;
          margin: 0 auto;
          color: #333;
        }

        /* ========== EN-TÊTE (HEADER) ========== */
        .report-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          margin-bottom: 40px;
          padding-bottom: 20px;
          border-bottom: 3px solid #E63946;
        }

        .header-element {
          flex: 0 0 auto;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .header-element.left {
          width: 80px;
          height: 80px;
        }

        .header-element.center {
          flex-grow: 1;
          text-align: center;
          padding: 0 20px;
        }

        .header-element.right {
          width: 80px;
          height: 80px;
        }

        .header-element img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }

        .bismillah {
          font-size: 18pt;
          color: #2E294E;
          font-weight: bold;
          line-height: 1.6;
          font-family: 'Amiri', serif;
        }

        /* ========== TITRE DU RAPPORT ========== */
        .report-title {
          text-align: center;
          margin: 30px 0;
          padding: 15px 20px;
          background-color: #E63946;
          color: white;
          font-size: 24px;
          font-weight: bold;
          border-radius: 4px;
        }

        /* ========== TABLEAUX ========== */
        table {
          border-collapse: collapse;
          width: 100%;
          margin-bottom: 20px;
          border: 1px solid #2E294E;
        }

        th, td {
          border: 1px solid #2E294E;
          padding: 12px;
          text-align: right;
        }

        th {
          background-color: #F8F9FA;
          font-weight: bold;
          text-align: center;
          color: #2E294E;
        }

        td {
          background-color: #FFFFFF;
        }

        tbody tr:nth-child(even) {
          background-color: #F8F9FA;
        }

        /* Bordure épaisse à droite (RTL) */
        table {
          border-right: 5px solid #2E294E;
        }

        /* ========== SECTIONS DE CONTENU ========== */
        .section {
          margin-bottom: 30px;
        }

        .section-title {
          font-size: 16px;
          font-weight: bold;
          color: #2E294E;
          margin-bottom: 15px;
          padding-bottom: 8px;
          border-bottom: 2px solid #E63946;
          text-align: right;
        }

        .section-content {
          text-align: right;
          line-height: 1.8;
          color: #333;
        }

        /* ========== LISTES À PUCES ========== */
        .bullet-list {
          text-align: right;
          margin-right: 20px;
        }

        .bullet-list li {
          list-style: none;
          margin-bottom: 8px;
          padding-right: 20px;
          position: relative;
        }

        .bullet-list li:before {
          content: "✓";
          position: absolute;
          right: 0;
          color: #006233;
          font-weight: bold;
          font-size: 18px;
        }

        /* ========== IMPRESSION ========== */
        @media print {
          .report-container {
            padding: 20px;
          }

          .no-print {
            display: none;
          }

          body {
            margin: 0;
            padding: 0;
          }
        }

        /* ========== STYLES POUR TABLEAU CONTEXTE ========== */
        .table-context {
          width: 100%;
        }

        .table-context td {
          width: 33.33%;
        }

        /* ========== STYLES POUR TABLEAU STATS ========== */
        .table-stats {
          width: 100%;
        }

        .table-stats td {
          width: 33.33%;
        }
      `}</style>

      {/* EN-TÊTE */}
      <div className="report-header">
        {/* Logo SHM - Extrême Gauche */}
        <div className="header-element left">
          {shmLogo && (
            <img 
              src={shmLogo} 
              alt="SHM Logo" 
            />
          )}
        </div>

        {/* Bismillah - Centre */}
        <div className="header-element center">
          <div className="bismillah">
            بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
          </div>
        </div>

        {/* Logo Unité - Extrême Droite */}
        <div className="header-element right">
          {data.unitLogo && (
            <img 
              src={data.unitLogo} 
              alt="Unit Logo" 
            />
          )}
        </div>
      </div>

      {/* TITRE DU RAPPORT */}
      <div className="report-title">
        {data.title}
      </div>

      {/* TABLEAU 1 : CONTEXTE */}
      <section className="section">
        <h3 className="section-title">معلومات الحصة</h3>
        <table className="table-context">
          <tbody>
            <tr>
              <th>الفئة المستهدفة</th>
              <th>المكان</th>
              <th>الزمان</th>
            </tr>
            <tr>
              <td>{data.targetAudience}</td>
              <td>{data.location}</td>
              <td>{new Date(data.dateTime).toLocaleDateString('ar-MA')} - {new Date(data.dateTime).toLocaleTimeString('ar-MA')}</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* TABLEAU 2 : إحصائيات المشاركين */}
      <section className="section">
        <h3 className="section-title">إحصائيات المشاركين</h3>
        <table className="table-stats">
          <tbody>
            <tr>
              <th>عدد القادة</th>
              <th>الإناث</th>
              <th>الذكور</th>
            </tr>
            <tr>
              <td>{data.leadersCount}</td>
              <td>{data.participantsGirls}</td>
              <td>{data.participantsBoys}</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* الهدف */}
      <section className="section">
        <h3 className="section-title">الهدف (لماذا؟)</h3>
        <div className="section-content">
          {data.objective}
        </div>
      </section>

      {/* الطريقة */}
      <section className="section">
        <h3 className="section-title">الطريقة / المراحل (كيف؟)</h3>
        <div className="section-content">
          {data.methodology}
        </div>
      </section>

      {/* التقييم */}
      <section className="section">
        <h3 className="section-title">التقييم</h3>
        
        <div style={{ marginBottom: '15px' }}>
          <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#006233', marginBottom: '8px', textAlign: 'right' }}>
            النقاط الإيجابية ✓
          </h4>
          <ul className="bullet-list">
            {data.evaluationPositive?.split('\n').filter(p => p.trim()).map((point, idx) => (
              <li key={idx}>{point.trim()}</li>
            ))}
          </ul>
        </div>

        <div style={{ marginBottom: '15px' }}>
          <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#E63946', marginBottom: '8px', textAlign: 'right' }}>
            النقاط السلبية
          </h4>
          <ul className="bullet-list">
            {data.evaluationNegative?.split('\n').filter(p => p.trim()).map((point, idx) => (
              <li key={idx}>{point.trim()}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* التوصيات */}
      <section className="section">
        <h3 className="section-title">التوصيات والاقتراحات</h3>
        <div className="section-content">
          {data.recommendations}
        </div>
      </section>

      {/* PHOTOS / LOGOS SUPPLÉMENTAIRES */}
      {data.logos && data.logos.length > 0 && (
        <section className="section">
          <h3 className="section-title">صور من الحصة</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', justifyContent: 'center' }}>
            {data.logos.map((logo, idx) => (
              <div key={idx} style={{ width: '150px', height: '150px', border: '1px solid #2E294E', borderRadius: '4px', overflow: 'hidden' }}>
                <img 
                  src={logo} 
                  alt={`Photo ${idx + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* BOUTON D'IMPRESSION */}
      <div className="no-print" style={{ textAlign: 'center', marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #ddd' }}>
        <button
          onClick={() => window.print()}
          style={{
            padding: '12px 30px',
            backgroundColor: '#E63946',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          طباعة أو تحميل PDF (Ctrl+P)
        </button>
      </div>
    </div>
  );
}
