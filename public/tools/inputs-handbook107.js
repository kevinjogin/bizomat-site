// KEVOS® batch 107
window.WORKOS_INPUTS = Object.assign(window.WORKOS_INPUTS || {}, {
  "race-time-predictor": {
    "d1": {
      "what": "The length of a race you ran flat out recently, in kilometres. A 10 km road race is 10; a parkrun is 5."
    },
    "t1h": {
      "what": "Whole hours of the recent race’s finish time. A 45-minute 10 km has 0 hours."
    },
    "t1m": {
      "what": "Whole minutes of the recent race’s finish time after the hours are removed, from 0 to 59."
    },
    "t1s": {
      "what": "Seconds of the recent race’s finish time after hours and minutes are removed; decimals are allowed."
    },
    "d2": {
      "what": "The length of the race you want a predicted time for, in kilometres: 21.0975 for a half marathon, 42.195 for a marathon."
    },
    "b": {
      "what": "How strongly your time grows with distance. 1 would mean the same pace at any distance; Riegel’s average for trained runners is 1.06.",
      "tip": "If you choose to use a second race, this box is ignored and your own exponent is used instead."
    },
    "use2": {
      "what": "Whether to work out a personal fatigue exponent from two of your own races instead of using the typed exponent."
    },
    "d3": {
      "what": "The length of a second recent all-out race, in kilometres. It must differ from the first race’s distance."
    },
    "t3h": {
      "what": "Whole hours of the second race’s finish time. A 1:40:00 half marathon has 1 hour."
    },
    "t3m": {
      "what": "Whole minutes of the second race’s finish time after the hours are removed, from 0 to 59."
    },
    "t3s": {
      "what": "Seconds of the second race’s finish time after hours and minutes are removed; decimals are allowed."
    }
  },
  "vdot-training-paces": {
    "d": {
      "what": "The length of a recent race run flat out, in kilometres, from 1.5 (1500 m) to 42.195 (the marathon)."
    },
    "th": {
      "what": "Whole hours of that race’s finish time. A 45-minute 10 km has 0 hours."
    },
    "tm": {
      "what": "Whole minutes of that race’s finish time after the hours are removed, from 0 to 59."
    },
    "ts": {
      "what": "Seconds of that race’s finish time after hours and minutes are removed; decimals are allowed."
    }
  },
  "heart-rate-zones": {
    "age": {
      "what": "Your age in whole years. It is used only to estimate maximum heart rate when no measured maximum is entered."
    },
    "rest": {
      "what": "Your pulse lying still just after waking, in beats per minute, ideally averaged over several mornings."
    },
    "max": {
      "what": "The highest heart rate you have reliably recorded at the end of an all-out effort, in beats per minute. Enter 0 to use an age estimate.",
      "tip": "A chest strap is more reliable than a wrist sensor for maximum heart rate."
    },
    "est": {
      "what": "Which published age formula estimates maximum heart rate when you have not measured it."
    },
    "method": {
      "what": "Whether zones are fractions of the heart rate reserve (maximum minus resting) or fractions of maximum heart rate alone."
    }
  },
  "aerobic-step-test": {
    "dist": {
      "what": "The length of every stage of the test in metres, the same for all stages and both tests, such as 2400 m on a track."
    },
    "hrmax": {
      "what": "The highest heart rate you have reliably recorded, in beats per minute, used to place the marathon effort guide."
    },
    "cmp": {
      "what": "Whether a second, later test is entered for comparison, or only the first test is analysed."
    },
    "hr1": {
      "what": "The heart rate held steady through the first stage of the test, in beats per minute. Each stage must be higher than the one before."
    },
    "am1": {
      "what": "Whole minutes taken to cover the first stage in the earlier test (test A)."
    },
    "as1": {
      "what": "Seconds, after the whole minutes, taken to cover the first stage in the earlier test (test A)."
    },
    "bm1": {
      "what": "Whole minutes taken to cover the first stage in the later test (test B)."
    },
    "bs1": {
      "what": "Seconds, after the whole minutes, taken to cover the first stage in the later test (test B)."
    },
    "hr2": {
      "what": "The heart rate held steady through the second stage of the test, in beats per minute. Each stage must be higher than the one before."
    },
    "am2": {
      "what": "Whole minutes taken to cover the second stage in the earlier test (test A)."
    },
    "as2": {
      "what": "Seconds, after the whole minutes, taken to cover the second stage in the earlier test (test A)."
    },
    "bm2": {
      "what": "Whole minutes taken to cover the second stage in the later test (test B)."
    },
    "bs2": {
      "what": "Seconds, after the whole minutes, taken to cover the second stage in the later test (test B)."
    },
    "hr3": {
      "what": "The heart rate held steady through the third stage of the test, in beats per minute. Each stage must be higher than the one before."
    },
    "am3": {
      "what": "Whole minutes taken to cover the third stage in the earlier test (test A)."
    },
    "as3": {
      "what": "Seconds, after the whole minutes, taken to cover the third stage in the earlier test (test A)."
    },
    "bm3": {
      "what": "Whole minutes taken to cover the third stage in the later test (test B)."
    },
    "bs3": {
      "what": "Seconds, after the whole minutes, taken to cover the third stage in the later test (test B)."
    },
    "hr4": {
      "what": "The heart rate held steady through the fourth stage of the test, in beats per minute. Each stage must be higher than the one before."
    },
    "am4": {
      "what": "Whole minutes taken to cover the fourth stage in the earlier test (test A)."
    },
    "as4": {
      "what": "Seconds, after the whole minutes, taken to cover the fourth stage in the earlier test (test A)."
    },
    "bm4": {
      "what": "Whole minutes taken to cover the fourth stage in the later test (test B)."
    },
    "bs4": {
      "what": "Seconds, after the whole minutes, taken to cover the fourth stage in the later test (test B)."
    },
    "hr5": {
      "what": "The heart rate held steady through the fifth stage of the test, in beats per minute. Each stage must be higher than the one before."
    },
    "am5": {
      "what": "Whole minutes taken to cover the fifth stage in the earlier test (test A)."
    },
    "as5": {
      "what": "Seconds, after the whole minutes, taken to cover the fifth stage in the earlier test (test A)."
    },
    "bm5": {
      "what": "Whole minutes taken to cover the fifth stage in the later test (test B)."
    },
    "bs5": {
      "what": "Seconds, after the whole minutes, taken to cover the fifth stage in the later test (test B)."
    }
  },
  "training-load-acwr": {
    "mMon": {
      "what": "Minutes of training on Monday, all sessions added together. Use 0 for a rest day."
    },
    "rMon": {
      "what": "How hard Monday’s training felt overall, from 0 (rest) to 10 (maximal), rated about half an hour after finishing."
    },
    "mTue": {
      "what": "Minutes of training on Tuesday, all sessions added together. Use 0 for a rest day."
    },
    "rTue": {
      "what": "How hard Tuesday’s training felt overall, from 0 (rest) to 10 (maximal), rated about half an hour after finishing."
    },
    "mWed": {
      "what": "Minutes of training on Wednesday, all sessions added together. Use 0 for a rest day."
    },
    "rWed": {
      "what": "How hard Wednesday’s training felt overall, from 0 (rest) to 10 (maximal), rated about half an hour after finishing."
    },
    "mThu": {
      "what": "Minutes of training on Thursday, all sessions added together. Use 0 for a rest day."
    },
    "rThu": {
      "what": "How hard Thursday’s training felt overall, from 0 (rest) to 10 (maximal), rated about half an hour after finishing."
    },
    "mFri": {
      "what": "Minutes of training on Friday, all sessions added together. Use 0 for a rest day."
    },
    "rFri": {
      "what": "How hard Friday’s training felt overall, from 0 (rest) to 10 (maximal), rated about half an hour after finishing."
    },
    "mSat": {
      "what": "Minutes of training on Saturday, all sessions added together. Use 0 for a rest day."
    },
    "rSat": {
      "what": "How hard Saturday’s training felt overall, from 0 (rest) to 10 (maximal), rated about half an hour after finishing."
    },
    "mSun": {
      "what": "Minutes of training on Sunday, all sessions added together. Use 0 for a rest day."
    },
    "rSun": {
      "what": "How hard Sunday’s training felt overall, from 0 (rest) to 10 (maximal), rated about half an hour after finishing."
    },
    "w1": {
      "what": "Total load of the previous seven-day week in arbitrary units, worked out as minutes × session effort and added up."
    },
    "w2": {
      "what": "Total load of the week two weeks back, worked out the same way."
    },
    "w3": {
      "what": "Total load of the week three weeks back, worked out the same way."
    },
    "hi": {
      "what": "The acute to chronic ratio above which this week is flagged as a sharp rise for review."
    },
    "lo": {
      "what": "The acute to chronic ratio below which this week is flagged as a marked drop in load."
    },
    "monoMax": {
      "what": "The monotony value above which the week is flagged as too uniform, with too little difference between days."
    }
  },
  "grade-adjusted-pace": {
    "pm": {
      "what": "Whole minutes of the pace per kilometre you would hold on flat ground at the effort you plan for this course."
    },
    "ps": {
      "what": "Seconds, after the whole minutes, of that flat-ground pace per kilometre. 5:30 per km is 5 minutes and 30 seconds."
    },
    "n": {
      "what": "How many of the six section rows describe the course, counted from section 1. Rows beyond this number are ignored."
    },
    "d1": {
      "what": "Horizontal length of section 1 in kilometres, read from the course map, profile or GPS track."
    },
    "e1": {
      "what": "Height at the end of section 1 minus height at its start, in metres: positive for a climb, negative for a descent."
    },
    "d2": {
      "what": "Horizontal length of section 2 in kilometres, read from the course map, profile or GPS track."
    },
    "e2": {
      "what": "Height at the end of section 2 minus height at its start, in metres: positive for a climb, negative for a descent."
    },
    "d3": {
      "what": "Horizontal length of section 3 in kilometres, read from the course map, profile or GPS track."
    },
    "e3": {
      "what": "Height at the end of section 3 minus height at its start, in metres: positive for a climb, negative for a descent."
    },
    "d4": {
      "what": "Horizontal length of section 4 in kilometres, read from the course map, profile or GPS track."
    },
    "e4": {
      "what": "Height at the end of section 4 minus height at its start, in metres: positive for a climb, negative for a descent."
    },
    "d5": {
      "what": "Horizontal length of section 5 in kilometres, read from the course map, profile or GPS track."
    },
    "e5": {
      "what": "Height at the end of section 5 minus height at its start, in metres: positive for a climb, negative for a descent."
    },
    "d6": {
      "what": "Horizontal length of section 6 in kilometres, read from the course map, profile or GPS track."
    },
    "e6": {
      "what": "Height at the end of section 6 minus height at its start, in metres: positive for a climb, negative for a descent."
    }
  },
  "sweat-rate-fluid-plan": {
    "pre": {
      "what": "Your body mass in kilograms just before the test session, weighed with minimal clothing after emptying your bladder."
    },
    "post": {
      "what": "Your body mass in kilograms just after the session, towelled dry, before eating or drinking anything."
    },
    "drink": {
      "what": "Litres of water, sports drink or other fluid swallowed during the session."
    },
    "urine": {
      "what": "Litres of urine passed during the session; usually 0, or about 0.2 to 0.3 for one stop."
    },
    "dur": {
      "what": "Length of the test session in minutes, from start to finish of the exercise."
    },
    "race": {
      "what": "How many hours you expect the race to take, used to spread the allowed mass loss over the race."
    },
    "lim": {
      "what": "The largest drop in body mass you plan to accept by the finish, as a percentage of starting mass."
    },
    "cho": {
      "what": "Grams of carbohydrate you aim to take in each hour of the race from all sources together."
    },
    "conc": {
      "what": "Grams of carbohydrate in each 100 mL of your race drink, shown on the label; 6 % is 6 g per 100 mL."
    },
    "na": {
      "what": "Milligrams of sodium in each litre of your sweat, from a sweat test or an assumed typical value."
    }
  },
  "training-block-taper": {
    "cur": {
      "what": "The distance you run in a typical week at present, averaged over the last three or four weeks, in kilometres."
    },
    "peak": {
      "what": "The weekly distance in kilometres you want to reach and hold before tapering for the race."
    },
    "weeks": {
      "what": "Whole weeks from the start of the plan to race day, with race week counted as the final week."
    },
    "inc": {
      "what": "The percentage by which weekly volume rises in each building week until the peak is reached."
    },
    "every": {
      "what": "How often a lighter recovery week comes, counted in building weeks: 4 means every fourth week. 0 means none."
    },
    "cut": {
      "what": "How much lighter a recovery week is than the current level, as a percentage of that level."
    },
    "taper": {
      "what": "How many of the final weeks, including race week, are used to reduce volume before the race."
    },
    "red": {
      "what": "How far below the final training level the race week falls, as a percentage of that level."
    },
    "share": {
      "what": "The long run as a percentage of the week’s total distance before the cap is applied."
    },
    "cap": {
      "what": "The longest single training run you plan, in kilometres; no week’s long run goes beyond it."
    }
  }
});
