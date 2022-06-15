import React, { useState } from "react";
import RateCard from "../../components/Billing/RateCard";
import RatecardClone from "../../components/Billing/RatecardClone";

function ratecardClone() {
  return (
    <div>
      <RateCard cloneStatus={true} editStatusFromClone={false} />
    </div>
  );
}

export default ratecardClone;
