/* Timeline wording. Edit freely: each item's "t" is the row label ("-" = one level in,
   "--" = two levels in). d = what happens, when / who / out = detail rows,
   href + tool = the button to the tool that does the step. Draft wording, Nov 2026. */
window.TIMELINES={
daily:{
  title:"In-season · daily reporting timeline",
  lede:"One practice day, from the read before practice to the note the coach gets the next morning.",
  foot:"In-season · daily · GPS + sRPE",
  items:[
    {t:"Before practice",phase:"In-season",d:"Look at yesterday before planning today.",when:"Morning of practice"},
    {t:"- Read yesterday's flags",d:"Open the last session read. Note who was flagged high, who hasn't had a speed exposure, and who missed the session.",who:"S&C / sport science",out:"Short list for the coach",href:"/gps/",tool:"GPS Staff Report"},
    {t:"- Agree today's targets",d:"Match the practice plan to the day type (High, Medium, Low or primer) and its target bands.",who:"S&C with head coach",href:"/periodization/",tool:"Periodization"},
    {t:"Practice · units on",d:"Pods charged and assigned to the right athletes before warm-up. Note drill start and end times if you want drill splits.",when:"Practice"},
    {t:"After practice",d:"Two jobs: subjective load and GPS load.",when:"Same day"},
    {t:"- Collect sRPE",d:"Ask each athlete for session RPE about 30 minutes after practice ends, then multiply by minutes.",when:"~30 min post",out:"Load per athlete",href:"/srpe-load/",tool:"sRPE Load Builder"},
    {t:"- Sync, export, upload",d:"Sync the units, export the PlayerData session, and load it into the GPS report.",when:"Within the hour",href:"/gps/",tool:"GPS Staff Report"},
    {t:"-- Flag check",d:"Check the flagged athletes against their own baseline, not the team average. Decide who needs a lighter day or a speed exposure.",who:"S&C / sport science",out:"Flag list"},
    {t:"Next morning · coach note",d:"Send the coach the 1–2 page view with flags only. Talk it through if anything is serious.",when:"Before the next practice",out:"1–2 page handout",href:"/gps-condensed/",tool:"GPS Condensed"}
  ]},
weekly:{
  title:"In-season · weekly monitoring timeline",
  lede:"The testing and reporting rhythm across one in-season week. CMJ and NordBord are taken after practice; speed is tested before practice, after the warm-up.",
  foot:"In-season · weekly · ForceDecks + NordBord + SmartSpeed",
  items:[
    {t:"Week start",phase:"In-season",d:"Set the week around match days before any testing is booked.",when:"Start of the week"},
    {t:"- Tag the week (MD codes)",d:"Tag each day relative to the match (MD-3, MD-2, MD-1…) so tests are compared on like days.",href:"/periodization/",tool:"Periodization"},
    {t:"Lift 1 (Mon or Tue)",d:"First lift of the week.",when:"Post-practice"},
    {t:"- ForceDecks CMJ",d:"Standard CMJ on the force plates after practice, same set-up every week.",who:"Testing lead",href:"/vald/",tool:"ForceDecks + NordBord"},
    {t:"-- Update the CMJ report",d:"Load the export, then look for changes beyond each athlete's smallest worthwhile change (SWC).",out:"CMJ report"},
    {t:"Lift 2",d:"Second lift of the week.",when:"Post-practice"},
    {t:"- NordBord",d:"Nordic hamstring test after practice.",who:"Testing lead",href:"/vald/",tool:"ForceDecks + NordBord"},
    {t:"-- Update the NordBord report",d:"Check peak force against baseline and left/right imbalance.",out:"NordBord report"},
    {t:"Last day of the week",d:"Speed day.",when:"Pre-practice"},
    {t:"- SmartSpeed",d:"Acceleration and fly splits after the standard warm-up, before practice load.",href:"/smartspeed/",tool:"SmartSpeed Profile"},
    {t:"Weekly coach meeting",d:"One read of the week: GPS load next to CMJ and NordBord changes, with who to watch next week.",when:"End of the week",out:"Weekly takeaway",href:"/neuro-load/",tool:"Neuro Load Takeaway"}
  ]},
rtp:{
  title:"Return to play · gate check timeline",
  lede:"Each gate has to be passed before the next phase starts. Criteria come from the athlete's protocol sheet; nothing identifiable goes on this site.",
  foot:"Return to play · gate checks · de-identified",
  items:[
    {t:"Injury logged",phase:"Return to play",d:"Sports medicine logs the injury. Use an initials or ID code only on this site.",who:"Athletic training"},
    {t:"- Build the timeline",d:"Pick the injury and classification to get a research-based timeline and calendar, then download the Excel template and fill in athlete details offline.",out:"Timeline + Excel template",href:"/rtp/",tool:"RTP Timeline Builder"},
    {t:"Gate 1 · Medical clearance",d:"Cleared by sports medicine to begin loading and rehab progressions.",who:"Athletic training / team physician"},
    {t:"- Pain and swelling under control",d:"Daily living is pain-free and swelling is managed, per the protocol sheet."},
    {t:"Gate 2 · Return to run",d:"Cleared to start linear running.",who:"Athletic training + S&C"},
    {t:"- Strength and hop benchmarks",d:"Compare the injured side to the healthy side and to pre-injury baseline (force plate, NordBord, hop tests, movement screen).",href:"/motion-lab/",tool:"motion-lab Uploader"},
    {t:"Gate 3 · Return to training",d:"Joins team training with limits.",who:"S&C + coach"},
    {t:"- Running load vs GPS baseline",d:"Check high-intensity distance, sprint exposure and top speed against the athlete's own pre-injury GPS numbers.",href:"/gps/",tool:"GPS Staff Report"},
    {t:"Gate 4 · Return to play",d:"Cleared for full competition.",who:"Medical + S&C + coach sign-off"},
    {t:"- Shared sign-off",d:"All three groups agree, and the decision is recorded in university systems."},
    {t:"Return to performance",d:"Keep watching GPS load and force tests against baseline for the first weeks back.",when:"First weeks back",href:"/vald/",tool:"ForceDecks + NordBord"}
  ]},
yearly:{
  title:"Yearly testing timeline",
  lede:"How testing and reporting change across the year, out of season and in season.",
  foot:"Out-of-season + in-season · yearly plan",
  items:[
    {t:"Pre-season baseline",phase:"Out-of-season",d:"Full battery to set each athlete's baseline for the year.",when:"Start of pre-season"},
    {t:"- Full battery",d:"ForceDecks CMJ, NordBord and SmartSpeed, plus any added tests.",href:"/vald/",tool:"ForceDecks + NordBord"},
    {t:"- Ratios and buckets",d:"Turn raw scores into ratios and squad z-scores, then group athletes for programming.",out:"Training buckets",href:"/ratio/",tool:"Ratio Calculator"},
    {t:"In season",phase:"In-season",d:"Testing shrinks to the weekly monitoring rhythm; GPS and sRPE run every day.",when:"Competition phase"},
    {t:"- Weekly monitoring",d:"CMJ, NordBord and speed on set days. See the Force & Readiness hub for the full week.",href:"/force/",tool:"Weekly timeline"},
    {t:"- Daily GPS and sRPE",d:"Session load every practice and match. See the GPS Reports hub for the full day.",href:"/gps-reports/",tool:"Daily timeline"},
    {t:"Post-season",phase:"Out-of-season",d:"Re-test the full battery and compare with pre-season.",when:"End of season"},
    {t:"- Pre vs post",d:"Six-quality radars, team and individual, pre-season against end of season.",out:"Season review",href:"/radar/",tool:"Performance Radar"},
    {t:"Off-season",d:"Training blocks with re-tests at the end of each block.",when:"Off-season blocks"},
    {t:"- Re-test and re-bucket",d:"Re-run the battery at the end of each block and move athletes between buckets when their profile changes.",href:"/ratio/",tool:"Ratio Calculator"},
    {t:"- Update the annual plan",d:"Set the next year's phases and weekly models.",href:"/periodization/",tool:"Periodization"}
  ]}
};
