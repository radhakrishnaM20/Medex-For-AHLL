import { useEffect, useState } from "react";
import CreateLeads from "../../components/Leads/CreateLeads";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";



export default function createLeads() {
  
  return (
   <>
   <CreateLeads />
   </>
  );
};