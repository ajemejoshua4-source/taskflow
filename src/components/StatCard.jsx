import { motion } from 'motion/react';

export default function StatCard({ label, value, note, icon: Icon, tone }) {
  return (
    <motion.div className="stat-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className={`stat-icon ${tone}`}><Icon size={19} /></div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-note">{note}</div>
    </motion.div>
  );
}
