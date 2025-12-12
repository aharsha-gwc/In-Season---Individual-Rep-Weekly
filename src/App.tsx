/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import RepScorecard from "./components/RepScorecard";
import domo from "ryuu.js";

function App() {
  const [repType, setRepType] = useState<any>([]);
  const [repName, setRepName] = useState<any>([]);
  const [fullData, setFullData] = useState<any>([]);

  useEffect(() => {
    domo
      .get("/data/v1/rep_scorecard_by_week")
      .then((res: any) => {
        console.log("Data fetched:", res);

        // Store full dataset
        setFullData(res);

        const rep_type = [...new Set(res.map((item: any) => item.REP_TYPE))];
        setRepType(rep_type);
        const rep_name = [...new Set(res.map((item: any) => item.REP_NAME))];
        setRepName(rep_name);
      })
      .catch((err: any) => {
        console.log("Error fetching data:", err);
      });
  }, []);

  return (
    <>
      <RepScorecard repType={repType} repName={repName} fullData={fullData} />
    </>
  );
}

export default App;
