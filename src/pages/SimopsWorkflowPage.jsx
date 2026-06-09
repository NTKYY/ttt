import React from 'react';
import PageLayout from '../components/shared/PageLayout';
import { Download, FileText, AlertTriangle, Users, MapPin, Navigation } from 'lucide-react';

export default function SimopsWorkflowPage() {
  return (
    <PageLayout title="ขั้นตอนและคู่มือ SIMOPs" subtitle="แนวทางการปฏิบัติงานที่มีความเสี่ยงทับซ้อนกัน">
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        
        {/* Intro & Download */}
        <div className="card slide-up" style={{ marginBottom: 20, background: 'linear-gradient(135deg, #005bac 0%, #0090c9 100%)', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
            <div>
              <h2 style={{ fontSize: 24, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
                <FileText /> ทำความรู้จักกับ SIMOPs
              </h2>
              <p style={{ opacity: 0.9, maxWidth: 600, lineHeight: 1.6 }}>
                SIMOPs (Simultaneous Operations) คือการบริหารจัดการความเสี่ยงที่เกิดจากการทำงานตั้งแต่ 2 งานขึ้นไปที่ "ทับซ้อนกัน" 
                ทั้งในด้านเวลาและสถานที่ เพื่อป้องกันอุบัติเหตุขั้นร้ายแรง
              </p>
            </div>
            <a 
              href="/documents/PTT-DAR-QSHEP-GSP-25-021_SIMOPs_Review_Rev1.pdf" 
              download 
              className="btn btn-secondary"
              style={{ background: 'white', color: 'var(--primary)', border: 'none', fontWeight: 600 }}
            >
              <Download size={18} />
              ดาวน์โหลดคู่มือฉบับเต็ม (PDF)
            </a>
          </div>
        </div>

        {/* What is SIMOPs */}
        <div className="card slide-up" style={{ marginBottom: 20, animationDelay: '0.1s' }}>
          <h3 style={{ fontSize: 18, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary)' }}>
            <MapPin /> ลักษณะงานที่ถือว่าเป็น SIMOPs
          </h3>
          <ul style={{ paddingLeft: 24, lineHeight: 1.8, color: 'var(--text-secondary)' }}>
            <li>ทำงานในพื้นที่เดียวกัน โดยมีระยะห่างกันในรัศมี <strong>น้อยกว่า 15 เมตร</strong> (ในระบบจะแสดงเป็นวงกลมรัศมี 15ม. รอบจุดทำงาน)</li>
            <li>ทำงานบน Platform เดียวกันที่มีทางเข้า-ออก หรือขึ้น-ลง <strong>เพียงทางเดียว</strong></li>
            <li>งานที่มีระบบกระบวนการผลิตเชื่อมต่อกัน (เช่น Hot Oil, Flare, Steam, Fuel Gas ฯลฯ) ที่อาจส่งผลกระทบถึง Plant ข้างเคียง</li>
          </ul>
        </div>

        {/* How to specify coordinates */}
        <div className="card slide-up" style={{ marginBottom: 20, animationDelay: '0.15s' }}>
          <h3 style={{ fontSize: 18, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary)' }}>
            <Navigation /> สรุปขั้นตอนการดูพิกัด Simops จากรูปภาพ
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ padding: 16, background: 'var(--surface)', borderLeft: '4px solid var(--primary)', borderRadius: '0 8px 8px 0' }}>
              <strong style={{ color: 'var(--primary)', display: 'block', marginBottom: 4, fontSize: 15 }}>ขั้นตอนที่ 1: ดูภาพรวมพื้นที่ทั้งหมด</strong>
              <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                หน้าจอจะแสดง พื้นที่เต็ม (Full) ของฝั่งโรงงานทั้งหมด โดยตัวระบบจะมีการแยกสัดส่วนตามพื้นที่การทำงานไว้ให้เรียบร้อยแล้ว
              </span>
            </div>
            <div style={{ padding: 16, background: 'var(--surface)', borderLeft: '4px solid var(--accent)', borderRadius: '0 8px 8px 0' }}>
              <strong style={{ color: 'var(--accent)', display: 'block', marginBottom: 4, fontSize: 15 }}>ขั้นตอนที่ 2: เลือกพื้นที่ที่ต้องการดูรายละเอียด</strong>
              <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                ให้ทำการ กดเลือกพื้นที่ (Select) จุดที่ต้องการจากแผนผังรวม เพื่อเจาะลึกเข้าไปดูแผนผังย่อยด้านใน ซึ่งในแต่ละพื้นที่จะมีพิกัดเฉพาะระบุไว้
              </span>
            </div>
            <div style={{ padding: 16, background: 'var(--surface)', borderLeft: '4px solid var(--risk-orange)', borderRadius: '0 8px 8px 0' }}>
              <strong style={{ color: 'var(--risk-orange)', display: 'block', marginBottom: 4, fontSize: 15 }}>ขั้นตอนที่ 3: ตรวจสอบพิกัดในแผนผังย่อย</strong>
              <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                ระบบจะเปิดหน้า แผนผังด้านใน (จากภาพตัวอย่างคือพื้นที่ของ GSP #5) หน้าจอนี้จะแสดงบล็อกรายละเอียดเชิงลึกเพื่อให้คุณสามารถระบุพิกัดพื้นที่ในการยื่นขออนุญาตเข้าทำงานได้อย่างถูกต้อง <strong>ตัวบล็อกในแผนผังจะถูกไฮไลต์เป็นสีเหลืองเพื่อความชัดเจนในการเลือกพิกัด</strong>
              </span>
            </div>
          </div>
          <p style={{ marginTop: 16, padding: '12px 16px', background: 'var(--risk-green-bg)', color: 'var(--risk-green)', borderRadius: 8, fontSize: 14, fontWeight: 500, textAlign: 'center' }}>
            เป็นระบบจัดการพื้นที่ที่ช่วยให้เช็กจุดทำงานซ้ำซ้อน (Simops) ได้ง่ายและชัดเจน
          </p>
        </div>

        {/* Roles */}
        <div className="card slide-up" style={{ marginBottom: 20, animationDelay: '0.2s' }}>
          <h3 style={{ fontSize: 18, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary)' }}>
            <Users /> ผู้เกี่ยวข้องและบทบาทหน้าที่
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div style={{ padding: 16, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8 }}>
              <strong style={{ color: 'var(--text)', display: 'block', marginBottom: 4 }}>ผู้ขออนุญาต (Requester)</strong>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>จัดทำใบอนุญาต เตรียมพื้นที่ และปฏิบัติตามกฎความปลอดภัยอย่างเคร่งครัด</span>
            </div>
            <div style={{ padding: 16, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8 }}>
              <strong style={{ color: 'var(--text)', display: 'block', marginBottom: 4 }}>ผู้ควบคุมงาน (Supervisor)</strong>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>ควบคุมผู้รับเหมา ประเมินและระบุตำแหน่งหน้างาน พร้อมกำหนดมาตรการป้องกันเพิ่มเติม</span>
            </div>
            <div style={{ padding: 16, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8 }}>
              <strong style={{ color: 'var(--text)', display: 'block', marginBottom: 4 }}>ผู้ตรวจสอบ (Inspector)</strong>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>ตรวจสอบความพร้อมหน้างานและมาตรการความปลอดภัย ก่อนเริ่มงานจริง</span>
            </div>
            <div style={{ padding: 16, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8 }}>
              <strong style={{ color: 'var(--accent)', display: 'block', marginBottom: 4 }}>ผู้อนุญาต (Area Owner)</strong>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>เจ้าของพื้นที่ มีอำนาจตัดสินใจอนุมัติ สั่งแก้ไข หรือเพิกถอนใบอนุญาต โดยพิจารณาจากระดับความเสี่ยง</span>
            </div>
          </div>
        </div>

        {/* Matrix Rules */}
        <div className="card slide-up" style={{ marginBottom: 20, animationDelay: '0.3s' }}>
          <h3 style={{ fontSize: 18, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary)' }}>
            <AlertTriangle /> การประเมินความเสี่ยง (SIMOPs Matrix)
          </h3>
          <p style={{ marginBottom: 16, color: 'var(--text-secondary)' }}>
            เมื่อมีการทำงานในพื้นที่เดียวกัน ระบบจะนำประเภทของงานมาเทียบกันอัตโนมัติ เพื่อประเมินระดับความเสี่ยง:
          </p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', padding: 16, background: '#FFF0F0', border: '1px solid #FECACA', borderRadius: 8 }}>
              <div style={{ width: 48, height: 48, borderRadius: 8, background: 'var(--risk-red)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: 24, flexShrink: 0 }}>
                แดง
              </div>
              <div>
                <h4 style={{ color: 'var(--risk-red)', marginBottom: 4 }}>High Risk (เสี่ยงสูงมาก)</h4>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  เสี่ยงต่อการเสียชีวิต เพลิงไหม้ หรือระเบิด <strong>ไม่ควรทำงานพร้อมกันเด็ดขาด</strong> 
                  หากจำเป็นต้องทำ ต้องระบุมาตรการเพิ่มเติมอย่างละเอียดเพื่อให้ผู้อนุญาตพิจารณาเป็นกรณีพิเศษ
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', padding: 16, background: '#FFFBF0', border: '1px solid #FDE68A', borderRadius: 8 }}>
              <div style={{ width: 48, height: 48, borderRadius: 8, background: 'var(--risk-orange)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: 24, flexShrink: 0 }}>
                เหลือง
              </div>
              <div>
                <h4 style={{ color: 'var(--risk-orange)', marginBottom: 4 }}>Medium Risk (เสี่ยงสูง)</h4>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  เสี่ยงบาดเจ็บต้องรักษาทางการแพทย์ หรือสารเคมีรั่วไหล สามารถทำงานพร้อมกันได้ แต่ <strong>ต้องระบุมาตรการป้องกันเพิ่มเติม</strong> ก่อนขออนุมัติ
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', padding: 16, background: '#F0FFF4', border: '1px solid #A7F3D0', borderRadius: 8 }}>
              <div style={{ width: 48, height: 48, borderRadius: 8, background: 'var(--risk-green)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: 24, flexShrink: 0 }}>
                เขียว
              </div>
              <div>
                <h4 style={{ color: 'var(--risk-green)', marginBottom: 4 }}>Low Risk (เสี่ยงต่ำ)</h4>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  เสี่ยงน้อยหรือไม่มีเลย สามารถทำงานพร้อมกันได้ตามมาตรฐานปกติ โดยไม่ต้องเพิ่มมาตรการพิเศษ
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </PageLayout>
  );
}
