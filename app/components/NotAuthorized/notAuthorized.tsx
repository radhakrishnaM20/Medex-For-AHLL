import React from "react";
import styles from "../../styles/NotAuthorized.module.css";

const NotAuthorized = () => {
  return (
    <>
      <div className={styles.body}>
        <div className={styles.lock}>
        <div>
          <div className="lock"></div>
          <h1 className={styles.message}>Not Authorized</h1>
          <p className="text-xs pl-[5.7rem]">! you are not authorized to access this page.</p>
        </div>
        </div>
        
      </div>
    </>
  );
};

export default NotAuthorized;
