import styles from "./Cards.module.css";

export default function CardSkeleton({ featured = false }) {
  const card = (
    <div className={`${styles.card} ${featured ? styles.featured : ""}`} aria-hidden="true">
      <div className={`${styles.media} ${styles.shimmer}`} />
      <div className={styles.body}>
        <div className={`${styles.line} ${styles.shimmer}`} style={{ width: "70%", height: "1.3rem" }} />
        <div className={`${styles.line} ${styles.shimmer}`} />
        <div className={`${styles.line} ${styles.shimmer}`} style={{ width: "85%" }} />
        <div className={`${styles.line} ${styles.shimmer}`} style={{ width: "6rem", height: "2.1rem" }} />
      </div>
    </div>
  );
  return featured ? <div className={styles.featuredWrap}>{card}</div> : card;
}