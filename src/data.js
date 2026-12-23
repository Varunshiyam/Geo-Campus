import { indoorLocationData } from './indoorLocationData.js';
import { campusDataService } from './services/campusDataService.js';

const rawNodes = {
  "EX12": { lat: 10.879920826815594, lon: 77.01838731765748 },
  "EX11": { lat: 10.879994578697115, lon: 77.01876282691957 },
  "EX10": { lat: 10.880052515981843, lon: 77.01909542083742 },
  "EX9": { lat: 10.88011837948846, lon: 77.01936900615694 },
  "EX8": { lat: 10.880038030525, lon: 77.01941326260568 },
  "EX7": { lat: 10.879887892768833, lon: 77.0194534957409 },
  "EX6": { lat: 10.879711414958763, lon: 77.01949506998064 },
  "EX5": { lat: 10.87946250204905, lon: 77.01956883072855 },
  "EX4": { lat: 10.879274170979256, lon: 77.01960772275926 },
  "EX3": { lat: 10.879155640874329, lon: 77.01960772275926 },
  "EX2": { lat: 10.878836926358446, lon: 77.01962247490884 },
  "EX1": { lat: 10.878603215574085, lon: 77.01963670373154 },
  "BH4": { lat: 10.878447093264196, lon: 77.0190779864788 },
  "BH3": { lat: 10.878439191236737, lon: 77.01962381601335 },
  "TurfGround": { lat: 10.879575764033733, lon: 77.01934218406679 },
  "BH2": { lat: 10.8782930036911, lon: 77.0197592675686 },
  "BH1": { lat: 10.8781454990679, lon: 77.0198705792427 },
  "AH6": { lat: 10.878150767091418, lon: 77.02006235718729 },
  "AH5": { lat: 10.878020383482092, lon: 77.02007979154587 },
  "AH4": { lat: 10.877853123616946, lon: 77.02010259032251 },
  "AH3": { lat: 10.877670059562497, lon: 77.02011331915857 },
  "E14": { lat: 10.877332905326387, lon: 77.02012673020363 },
  "E15": { lat: 10.877350026449127, lon: 77.02034398913383 },
  "E12": { lat: 10.877310516164393, lon: 77.020732909441 },
  "E13": { lat: 10.87719988733929, lon: 77.02103465795518 },
  "E11": { lat: 10.877435632048078, lon: 77.02081203460695 },
  "E10": { lat: 10.877525188648388, lon: 77.02086433768272 },
  "E8": { lat: 10.8776331833365, lon: 77.02104605734348 },
  "E9": { lat: 10.877679278618288, lon: 77.0211647450924 },
  "E7": { lat: 10.877855757631295, lon: 77.02102661132812 },
  "E6": { lat: 10.878016432462733, lon: 77.02102795243265 },
  "AH10": { lat: 10.87818764325341, lon: 77.02103734016418 },
  "AH9": { lat: 10.878183692236265, lon: 77.02085629105568 },
  "AH8": { lat: 10.878177107207595, lon: 77.02070340514184 },
  "AH7": { lat: 10.87816130313816, lon: 77.02033191919328 },
  "C15": { lat: 10.878218592885837, lon: 77.02032051980495 },
  "C14": { lat: 10.878300247219826, lon: 77.02029135078193 },
  "C13": { lat: 10.878441825245918, lon: 77.02029705047607 },
  "FirstYearHostel": { lat: 10.878406266120107, lon: 77.01888889074327 },
  "C12": { lat: 10.878502407450494, lon: 77.02038623392583 },
  "C11": { lat: 10.878524796522976, lon: 77.02046334743501 },
  "C10": { lat: 10.878707860052595, lon: 77.02048346400261 },
  "C9": { lat: 10.87883429235275, lon: 77.02056527137758 },
  "C8": { lat: 10.87885668140032, lon: 77.02064573764802 },
  "C4": { lat: 10.878840218865497, lon: 77.02095553278924 },
  "E1": { lat: 10.878198179298844, lon: 77.02129483222963 },
  "E2": { lat: 10.878050345377154, lon: 77.02130187302829 },
  "E3": { lat: 10.877684546650038, lon: 77.02129483222963 },
  "E4": { lat: 10.877402706820613, lon: 77.02128410339357 },
  "E5": { lat: 10.877155108993648, lon: 77.02128142118455 },
  "R3": { lat: 10.878477384367482, lon: 77.02128008008005 },
  "R2": { lat: 10.878580110694848, lon: 77.0212706923485 },
  "R1": { lat: 10.878735517122832, lon: 77.02122777700426 },
  "C6": { lat: 10.878881704451489, lon: 77.02119156718256 },
  "F1": { lat: 10.879022623700436, lon: 77.02115535736085 },
  "C5": { lat: 10.879130617846135, lon: 77.02111378312112 },
  "C3": { lat: 10.87924387995692, lon: 77.02112451195717 },
  "C2": { lat: 10.879258696218232, lon: 77.02103566378356 },
  "C1": { lat: 10.879180334650062, lon: 77.0209612324834 },
  "CL1": { lat: 10.879252440463546, lon: 77.02034398913383 },
  "CL2": { lat: 10.879181980901718, lon: 77.02035538852216 },
  "CL3": { lat: 10.879197784917032, lon: 77.02062696218492 },
  "CL4": { lat: 10.879209967178257, lon: 77.02074632048608 },
  "CL5": { lat: 10.879229392945142, lon: 77.0209300518036 },
  "C-Lab": { lat: 10.879308413000798, lon: 77.02034130692483 },
  "Store": { lat: 10.878472774851959, lon: 77.02121771872045 },
  "M6": { lat: 10.879516499047112, lon: 77.02109903097153 },
  "M4": { lat: 10.879685733477688, lon: 77.0210762321949 },
  "M3": { lat: 10.879947157681613, lon: 77.02103734016418 },
  "M1": { lat: 10.880215825138446, lon: 77.02102661132812 },
  "FirstYearGround": { lat: 10.878574842678924, lon: 77.01951250433922 },
  "TennisCourt": { lat: 10.87912403283837, lon: 77.0194521546364 },
  "M2": { lat: 10.880214279276725, lon: 77.02130287885667 },
  "L1": { lat: 10.880214255451648, lon: 77.0215053856373 },
  "LBlock": { lat: 10.880360224019858, lon: 77.0215067267418 },
  "EN5": { lat: 10.880246900243678, lon: 77.02189296483995 },
  "EN0": { lat: 10.880256571715382, lon: 77.02200964093208 },
  "EN1": { lat: 10.880304793218917, lon: 77.02233016490938 },
  "EN2": { lat: 10.880381633478317, lon: 77.02236235141756 },
  "EN3": { lat: 10.880446860511313, lon: 77.02242471277715 },
  "EN4": { lat: 10.880431047176591, lon: 77.0225226134062 },
  "EN6": { lat: 10.880287818615388, lon: 77.02238380908967 },
  "EN7": { lat: 10.880291982435864, lon: 77.02248439192773 },
  "EN8": { lat: 10.88033680074075, lon: 77.02253669500352 },
  "Entrance": { lat: 10.880440899736866, lon: 77.02258564531803 },
  "L2": { lat: 10.880124633237742, lon: 77.0215053856373 },
  "ML1": { lat: 10.880125948790944, lon: 77.02145442366601 },
  "L3": { lat: 10.880019358279087, lon: 77.02149063348772 },
  "ML2": { lat: 10.880016754245691, lon: 77.0214530825615 },
  "L4": { lat: 10.879904239910715, lon: 77.02149834483863 },
  "ML3": { lat: 10.879901604470499, lon: 77.02144302427769 },
  "L5": { lat: 10.879749197124072, lon: 77.02150136232378 },
  "L6": { lat: 10.87971455157038, lon: 77.02128410339357 },
  "ML4": { lat: 10.879797952066903, lon: 77.02121570706369 },
  "A3": { lat: 10.879761460915509, lon: 77.02180679887533 },
  "A2": { lat: 10.87979106456737, lon: 77.02207535505296 },
  "A1": { lat: 10.879948112399843, lon: 77.02205389738084 },
  "A4": { lat: 10.879889214313883, lon: 77.0225501060486 },
  "A5": { lat: 10.8800680009111, lon: 77.02252328395845 },
  "L7": { lat: 10.879703148368558, lon: 77.02154427766801 },
  "L8": { lat: 10.879303971778334, lon: 77.02158182859422 },
  "L9": { lat: 10.879269988222914, lon: 77.02156104147436 },
  "DBlock": { lat: 10.879192942997335, lon: 77.02149063348772 },
  "L10": { lat: 10.879248748709468, lon: 77.02125459909439 },
  "COE": { lat: 10.879195606540474, lon: 77.02125392854215 },
  "A7": { lat: 10.879248966023603, lon: 77.02167570590974 },
  "A8": { lat: 10.879275317594333, lon: 77.02185675501823 },
  "A9": { lat: 10.87929655772034, lon: 77.0220673084259 },
  "A10": { lat: 10.879320264491714, lon: 77.02218264341356 },
  "A11": { lat: 10.879818094129867, lon: 77.02212363481523 },
  "A13": { lat: 10.87937637937702, lon: 77.02265605330467 },
  "A14": { lat: 10.879330799739312, lon: 77.0223355293274 },
  "A15": { lat: 10.879357138235596, lon: 77.0225501060486 },
  "B1": { lat: 10.879017088561785, lon: 77.02267080545425 },
  "B2": { lat: 10.878984820626428, lon: 77.02291488647462 },
  "B4": { lat: 10.878205284270726, lon: 77.0226949453354 },
  "B6": { lat: 10.878611144096023, lon: 77.02298998832704 },
  "ABlock": { lat: 10.879522753382469, lon: 77.02188760042192 },
  "A17": { lat: 10.87949639894573, lon: 77.02157109975816 },
  "A18": { lat: 10.879543836930202, lon: 77.02215582132341 },
  "BH5": { lat: 10.878443800752768, lon: 77.01926708221436 },
  "FirstYearGround2": { lat: 10.878581427698828, lon: 77.0192925632 },
  "AcademicHall2": { lat: 10.877581992038936, lon: 77.01990276575089 },
  "AcademicHall1": { lat: 10.877587236580023, lon: 77.02001944184305 },
  "Ragavendra": { lat: 10.878322200603058, lon: 77.02121973037721 },
  "NewPlacementCell": { lat: 10.8789647847315, lon: 77.02080130577089 },
  "AEntrance2": { lat: 10.879736437938192, lon: 77.02183663845064 },
  "AEntrance3": { lat: 10.87950728004814, lon: 77.02161669731142 },
  "AEntrance1": { lat: 10.879750924925315, lon: 77.02209144830705 },
  "AEntrance4": { lat: 10.879325534010093, lon: 77.02189832925798 },
  "AEntrance5": { lat: 10.879557326039171, lon: 77.02211290597917 },
  "InsidePraking": { lat: 10.879559301538642, lon: 77.02119827270509 },
  "InsidePrakingPath": { lat: 10.879666636990347, lon: 77.02122241258623 },
  "BasketBallCourt": { lat: 10.879905013744846, lon: 77.02087908983232 },
  "BasketBallCourtpath": { lat: 10.879918183725724, lon: 77.02097028493883 },
  "HG1": { lat: 10.87926495197279, lon: 77.02056527137758 },
  "HG2": { lat: 10.879322900008722, lon: 77.02049553394318 },
  "Hg3": { lat: 10.879486208049407, lon: 77.02044725418092 },
  "HockeyGround": { lat: 10.87980492187114, lon: 77.0203721523285 },
  "HockeyGroundPath": { lat: 10.87970746396182, lon: 77.02039629220964 },
  "NewPlacementPath": { lat: 10.879025257704466, lon: 77.0207865536213 },
  "CEntrance2": { lat: 10.878943603569043, lon: 77.02066719532014 },
  "CEntrance1": { lat: 10.879093741800792, lon: 77.02075302600862 },
  "CEntrance3": { lat: 10.879120081833653, lon: 77.02062159776689 },
  "Academichall1Entrance": { lat: 10.877654255466194, lon: 77.02002346515657 },
  "AcademicHallEntrance2": { lat: 10.877650304441987, lon: 77.01990276575089 },
  "EBlock": { lat: 10.877097160536367, lon: 77.0206591486931 },
  "CBlock": { lat: 10.879014721688243, lon: 77.02056258916856 },
  "EBlockEntrance": { lat: 10.87722622753946, lon: 77.02070206403734 },
  "BoysHostel": { lat: 10.87819982555592, lon: 77.02133975923063 },
  "BoysHostelEntrance": { lat: 10.87819982555592, lon: 77.02133975923063 },
  "BoysHostelCBlock": { lat: 10.877966386213046, lon: 77.02164351940156 },
  "BoysHostelDBlock": { lat: 10.877531773691459, lon: 77.0216676592827 },
  "BoysHostelGBlock": { lat: 10.877252567737315, lon: 77.02168107032777 },
  "BoysHostelHBlock": { lat: 10.876920681074356, lon: 77.02168107032777 },
  "Auditorium": { lat: 10.878424704185862, lon: 77.02090859413148 },
  "AuditoriumEntrance": { lat: 10.878566940654864, lon: 77.0211486518383 },
  "Ad1": { lat: 10.878674934965634, lon: 77.02119290828705 },
  "Ad2": { lat: 10.878580110694848, lon: 77.02120363712311 },
  "FoodCourt": { lat: 10.878798733273754, lon: 77.02150136232378 },
  "Canteen": { lat: 10.878798733273754, lon: 77.02150136232378 },
  "FCEntrance1": { lat: 10.878864583416712, lon: 77.02124655246736 },
  "FCEntrance2": { lat: 10.878975211624113, lon: 77.0216676592827 },
  "Newhall1": { lat: 10.879238611952728, lon: 77.02255278825761 },
  "NewHall2": { lat: 10.87923070994626, lon: 77.0223355293274 },
  "Newhall2Entrance": { lat: 10.879299193995388, lon: 77.02233821153641 },
  "NewhallEntrance1": { lat: 10.879316315005205, lon: 77.02255278825761 },
  "BBlock": { lat: 10.8789014594904, lon: 77.02241063117981 },
  "BBlockEntrance": { lat: 10.87900418567165, lon: 77.02261447906496 },
  "DBlockEntrance": { lat: 10.87923070994626, lon: 77.0215952396393 },
  "MBlock": { lat: 10.880326452844413, lon: 77.02087372541429 },
  "MBlockEntrance": { lat: 10.88021845913193, lon: 77.02099174261095 },
  "G1": { lat: 10.880267188007037, lon: 77.0210185647011 },
  "G2": { lat: 10.880368596721588, lon: 77.02102661132812 },
  "G3": { lat: 10.880581950008407, lon: 77.02101320028306 },
  "G4": { lat: 10.880763695280423, lon: 77.02099710702898 },
  "KabaddaiGround": { lat: 10.880389668657942, lon: 77.02118486166002 },
  "KabaddaiGroundEntrance": { lat: 10.880272455993063, lon: 77.02118217945099 },
  "LBlockEntrance": { lat: 10.880289576946979, lon: 77.02150404453279 },
  "FirstyearHostelEntrance": { lat: 10.878426021190517, lon: 77.0190015435219 },
  "Ex13": { lat: 10.8797390719359, lon: 77.01756387948991 },
  "Exit": { lat: 10.87982599384734, lon: 77.01730638742448 },
  "Library": { lat: 10.880442348492323, lon: 77.0216864347458 },
  "LibraryEntrance": { lat: 10.88041074059281, lon: 77.0217937231064 },
  "ML5": { lat: 10.880026177546995, lon: 77.02115803956987 },
  "OpenAuditorium": { lat: 10.879386116035082, lon: 77.02065646648408 },
  "OpenAuditoriumEntrance": { lat: 10.87926495197279, lon: 77.020732909441 },
  "COEEntrance": { lat: 10.879229392945154, lon: 77.0212934911251 },
  "StoreEntrance": { lat: 10.878470140843069, lon: 77.02125325798988 },
  "KCEParking": { lat: 10.880916466582773, lon: 77.0228558778763 },
  "OT1": { lat: 10.880921734557322, lon: 77.02303290367128 },
  "OT2": { lat: 10.880595119959375, lon: 77.02284783124924 },
  "OT3": { lat: 10.880708381513715, lon: 77.02304363250734 },
  "OT4": { lat: 10.880439714500824, lon: 77.02266544103624 },
  "BusBay": { lat: 10.881042897946203, lon: 77.02331453561784 },
  "PowerHose": { lat: 10.878822439326884, lon: 77.0219385623932 },
  "GirlsHostelEntrance": { lat: 10.878195545287523, lon: 77.02301144599916 },
  "GirlsHostel": { lat: 10.877581820014106, lon: 77.02282637357712 },
  "JBlockHostel": { lat: 10.88014602430285, lon: 77.01857373118402 },
  "JBlockHostelEntrance": { lat: 10.880020909556618, lon: 77.0185911655426 },
  "SnacksBox": { lat: 10.878327245825336, lon: 77.02038019895554 },
  "SnacksBoxEntrance": { lat: 10.878300905722428, lon: 77.02032387256624 },
  "BusBayEntrance": { lat: 10.880790035165731, lon: 77.02312141656877 },
};

const rawAdjacency = {
  "EX12": ["EX11", "Ex13"],
  "EX11": ["EX12", "EX10", "JBlockHostelEntrance"],
  "EX10": ["EX11", "EX9"],
  "EX9": ["EX10", "EX8"],
  "EX8": ["EX9", "EX7"],
  "EX7": ["EX8", "EX6"],
  "EX6": ["EX7", "EX5", "TurfGround"],
  "EX5": ["EX6", "EX4"],
  "EX4": ["EX5", "EX3"],
  "EX3": ["EX4", "EX2", "TennisCourt"],
  "EX2": ["EX3", "EX1"],
  "EX1": ["EX2", "BH3"],
  "BH2": ["BH3", "BH1"],
  "BH1": ["BH2", "AH6"],
  "AH6": ["BH1", "AH5", "AH7"],
  "AH5": ["AH6", "AH4"],
  "AH4": ["AH5", "AH3"],
  "AH3": ["AH4", "E14", "Academichall1Entrance"],
  "E14": ["AH3", "E15"],
  "E15": ["E14", "E12"],
  "E12": ["E15", "E13", "E11", "EBlockEntrance"],
  "E13": ["E12", "E5"],
  "E11": ["E12", "E10"],
  "E10": ["E11", "E8"],
  "E8": ["E10", "E9", "E7"],
  "E9": ["E8", "E3"],
  "E7": ["E8", "E6"],
  "E6": ["E7", "AH10"],
  "AH10": ["E6", "AH9", "E1"],
  "AH9": ["AH10", "AH8"],
  "AH8": ["AH9", "AH7"],
  "AH7": ["AH8", "AH6", "C15"],
  "C15": ["AH7", "C14"],
  "C14": ["C15", "C13", "SnacksBoxEntrance"],
  "C13": ["C14", "C12"],
  "BH4": ["BH3", "FirstyearHostelEntrance", "BH5"],
  "TurfGround": ["EX6"],
  "C12": ["C13", "C11"],
  "C11": ["C12", "C10"],
  "C10": ["C11", "C9"],
  "C9": ["C10", "C8"],
  "C8": ["C9", "C4", "CEntrance2"],
  "C4": ["C8", "C6"],
  "E1": ["AH10", "E2", "R3", "BoysHostelEntrance"],
  "E2": ["E3", "E1"],
  "E3": ["E4", "E9", "E2"],
  "E4": ["E5", "E3"],
  "E5": ["E13", "E4"],
  "R3": ["R2", "E1", "StoreEntrance"],
  "R2": ["R1", "R3"],
  "R1": ["C6", "R2", "Ad1"],
  "C6": ["C4", "F1", "R1", "FCEntrance1"],
  "F1": ["C5", "C6"],
  "C5": ["C3", "F1"],
  "C3": ["C5", "C2", "M6", "L10"],
  "C2": ["C3", "C1"],
  "C1": ["C2", "CL5"],
  "CL1": ["CL2", "C-Lab"],
  "CL2": ["CL3", "CL1"],
  "CL3": ["CL4", "CL2", "HG1", "CEntrance3"],
  "CL4": ["CL5", "CL3", "NewPlacementPath", "CEntrance1", "OpenAuditoriumEntrance"],
  "CL5": ["C1", "CL4"],
  "C-Lab": ["CL1"],
  "Store": ["StoreEntrance", "Ragavendra"],
  "M6": ["C3", "M4"],
  "M4": ["M6", "M3", "L6"],
  "M3": ["M4", "M1", "BasketBallCourtpath", "ML5"],
  "M1": ["M3", "M2", "MBlockEntrance", "G1", "KabaddaiGroundEntrance"],
  "FirstYearGround": ["BH3"],
  "TennisCourt": ["EX3"],
  "M2": ["M1", "L1", "KabaddaiGroundEntrance"],
  "L1": ["M2", "EN5", "L2", "LBlockEntrance"],
  "EN5": ["L1", "EN0", "LibraryEntrance"],
  "EN0": ["EN5", "EN1", "A1"],
  "EN1": ["EN0", "EN2", "EN6"],
  "EN2": ["EN1", "EN3"],
  "EN3": ["EN2", "EN4"],
  "EN4": ["EN3", "EN8", "Entrance"],
  "EN6": ["EN1", "EN7"],
  "EN7": ["EN6", "EN8", "A5"],
  "EN8": ["EN7", "EN4"],
  "Entrance": ["EN4", "OT4"],
  "L2": ["L1", "ML1", "L3"],
  "ML1": ["L2"],
  "L3": ["L2", "ML2", "L4"],
  "ML2": ["L3"],
  "L4": ["ML3", "L3", "L5"],
  "ML3": ["L4"],
  "L5": ["L4", "L6", "A3", "L7"],
  "L6": ["L5", "ML4", "M4", "InsidePrakingPath"],
  "ML4": ["L6"],
  "A3": ["L5", "A2", "AEntrance2"],
  "A2": ["A3", "A1", "A11", "AEntrance1"],
  "A1": ["A2", "EN0"],
  "A4": ["A5", "A11", "A13"],
  "A5": ["A4", "EN7"],
  "L7": ["L5", "L8"],
  "L8": ["L7", "L9", "A7", "DBlockEntrance"],
  "L9": ["L8", "DBlockEntrance", "L10"],
  "L10": ["COEEntrance", "C3", "L9"],
  "A7": ["L8", "A8", "FCEntrance2", "DBlockEntrance"],
  "A8": ["A7", "A9", "AEntrance4"],
  "A9": ["A8", "A10"],
  "A10": ["A9", "A11", "A14"],
  "A11": ["A2", "A4", "A10"],
  "A13": ["A4", "A15", "B1"],
  "A14": ["A10", "A15", "Newhall2Entrance"],
  "A15": ["A14", "A13", "NewhallEntrance1"],
  "B1": ["A13", "B2", "B4", "BBlockEntrance"],
  "B2": ["B1", "B6"],
  "B4": ["B1", "GirlsHostelEntrance"],
  "B6": ["B2", "GirlsHostelEntrance"],
  "A17": ["AEntrance3"],
  "A18": ["AEntrance5"],
  "BH5": ["BH4", "FirstYearGround2"],
  "FirstYearGround2": ["BH5"],
  "Ragavendra": ["Store"],
  "BH3": ["BH4", "BH2", "FirstYearGround", "EX1"],
  "AEntrance2": ["A3"],
  "AEntrance3": ["A17"],
  "AEntrance1": ["A2"],
  "AEntrance4": ["A8"],
  "AEntrance5": ["A18"],
  "InsidePrakingPath": ["L6"],
  "BasketBallCourtpath": ["M3"],
  "HG1": ["CL3", "HG2"],
  "HG2": ["HG1", "Hg3"],
  "Hg3": ["HG2", "HockeyGroundPath"],
  "HockeyGroundPath": ["Hg3"],
  "NewPlacementPath": ["CL4"],
  "CEntrance2": ["C8"],
  "CEntrance1": ["CL4"],
  "CEntrance3": ["CL3"],
  "Academichall1Entrance": ["AH3", "AcademicHallEntrance2"],
  "AcademicHallEntrance2": ["Academichall1Entrance"],
  "EBlockEntrance": ["E12"],
  "BoysHostelEntrance": ["E1"],
  "AuditoriumEntrance": ["Ad2"],
  "Ad1": ["R1", "Ad2"],
  "Ad2": ["Ad1", "AuditoriumEntrance", "StoreEntrance"],
  "FCEntrance1": ["C6"],
  "FCEntrance2": ["A7", "PowerHose"],
  "Newhall2Entrance": ["A14"],
  "NewhallEntrance1": ["A15"],
  "BBlockEntrance": ["B1"],
  "DBlockEntrance": ["L8", "A7", "L9"],
  "MBlockEntrance": ["M1"],
  "G1": ["M1", "G2"],
  "G2": ["G3", "G1"],
  "G3": ["G4", "G2"],
  "G4": ["G3"],
  "KabaddaiGroundEntrance": ["M2", "M1"],
  "LBlockEntrance": ["L1"],
  "FirstyearHostelEntrance": ["BH4"],
  "Ex13": ["EX12", "Exit"],
  "Exit": ["Ex13"],
  "LibraryEntrance": ["EN5"],
  "ML5": ["M3"],
  "OpenAuditoriumEntrance": ["CL4"],
  "COEEntrance": ["L10"],
  "StoreEntrance": ["R3", "Ad2", "Store"],
  "KCEParking": ["OT1"],
  "OT1": ["KCEParking", "OT3"],
  "OT2": ["OT3", "OT4"],
  "OT3": ["OT1", "OT2", "BusBayEntrance"],
  "OT4": ["OT2", "Entrance"],
  "PowerHose": ["FCEntrance2"],
  "GirlsHostelEntrance": ["B6", "B4"],
  "JBlockHostelEntrance": ["EX11"],
  "SnacksBoxEntrance": ["C14"],
  "BusBayEntrance": ["OT3"],
};

// Entrance node mapping: maps destination IDs to their nearest routable entrance node
const rawEntranceMap = {
  "ABlock": "AEntrance2",
  "BBlock": "BBlockEntrance",
  "CBlock": "CEntrance1",
  "DBlock": "DBlockEntrance",
  "EBlock": "EBlockEntrance",
  "MBlock": "MBlockEntrance",
  "LBlock": "LBlockEntrance",
  "Library": "LibraryEntrance",
  "FoodCourt": "FCEntrance1",
  "Canteen": "FCEntrance1",
  "Auditorium": "AuditoriumEntrance",
  "OpenAuditorium": "OpenAuditoriumEntrance",
  "SnacksBox": "SnacksBoxEntrance",
  "COE": "COEEntrance",
  "NewPlacementCell": "NewPlacementPath",
  "GirlsHostel": "GirlsHostelEntrance",
  "BoysHostel": "BoysHostelEntrance",
  "KabaddaiGround": "KabaddaiGroundEntrance",
  "AcademicHall1": "Academichall1Entrance",
  "AcademicHall2": "AcademicHallEntrance2",
  "NewHall": "NewhallEntrance1",
  "SeminarHall": "Newhall2Entrance",
  "JBlockHostel": "JBlockHostelEntrance",
  "FirstYearHostel": "FirstyearHostelEntrance",
  "BasketBallCourt": "BasketBallCourtpath",
  "HockeyGround": "HockeyGroundPath",
  "BusBay": "BusBayEntrance",
  "Newhall1": "NewhallEntrance1",
  "NewHall2": "Newhall2Entrance",
  "InsidePraking": "InsidePrakingPath",
};

/**
 * Resolves a destination ID to its nearest routable entrance node.
 * - If the destination has a mapped entrance, returns that entrance node.
 * - If the destination itself has adjacency (is directly routable), returns itself.
 * - Fallback: returns the destination ID as-is.
 */
const rawLocationData = {
  "ABlock": {
    id: "ABlock",
    name: "Block A",
    category: "block",
    opens: 8,
    closes: 17,
    type: "destination",
    description: "Main academic block housing Computer Science and Electronics departments",
    facilities: ["Classrooms", "Computer Labs", "Faculty Rooms", "Seminar Halls"],
    departments: ["Computer Science", "Electronics & Communication"],
    indoorLocations: []
  },
  "BBlock": {
    id: "BBlock",
    name: "Block B",
    category: "block",
    opens: 8,
    closes: 17,
    type: "destination",
    description: "Academic block with modern classrooms and laboratories",
    facilities: ["Classrooms", "Labs", "Faculty Rooms"],
    departments: ["Mechanical", "Civil"],
    indoorLocations: []
  },
  "CBlock": {
    id: "CBlock",
    name: "Block C",
    category: "block",
    opens: 8,
    closes: 17,
    type: "destination",
    description: "Central academic block with multiple departments",
    facilities: ["Classrooms", "Computer Labs", "Study Areas"],
    departments: ["Information Technology", "Science & Humanities"],
    indoorLocations: []
  },
  "DBlock": {
    id: "DBlock",
    name: "Block D",
    category: "block",
    opens: 8,
    closes: 17,
    type: "destination",
    description: "Academic block for engineering departments",
    facilities: ["Classrooms", "Labs", "Project Rooms"],
    departments: ["Electrical", "Instrumentation"],
    indoorLocations: []
  },
  "EBlock": {
    id: "EBlock",
    name: "Block E",
    category: "block",
    opens: 8,
    closes: 17,
    type: "destination",
    description: "Engineering block with specialized laboratories",
    facilities: ["Classrooms", "Labs", "Workshops"],
    departments: ["Engineering"],
    indoorLocations: []
  },
  "MBlock": {
    id: "MBlock",
    name: "Block M",
    category: "block",
    opens: 8,
    closes: 17,
    type: "destination",
    description: "Multi-purpose academic block",
    facilities: ["Classrooms", "Labs", "Faculty Rooms"],
    departments: ["Multiple Departments"],
    indoorLocations: []
  },
  "LBlock": {
    id: "LBlock",
    name: "Block L",
    category: "block",
    opens: 8,
    closes: 17,
    type: "destination",
    description: "Academic block with classrooms and labs",
    facilities: ["Classrooms", "Labs"],
    indoorLocations: []
  },
  "Library": {
    id: "Library",
    name: "Central Library",
    category: "library",
    opens: 8,
    closes: 20,
    type: "destination",
    description: "Central library with extensive collection of books, journals, and digital resources",
    facilities: ["Reading Halls", "Digital Library", "Study Rooms", "Book Collection"],
    indoorLocations: []
  },
  "FoodCourt": {
    id: "FoodCourt",
    name: "Food Court",
    category: "food",
    opens: 7,
    closes: 21,
    type: "destination",
    description: "Main dining facility with variety of food options",
    facilities: ["Multiple Counters", "Seating Area", "Cafeteria"],
    indoorLocations: []
  },
  "Canteen": {
    id: "Canteen",
    name: "Canteen",
    category: "food",
    opens: 8,
    closes: 18,
    type: "destination",
    description: "Campus canteen serving meals and snacks",
    facilities: ["Dining Area", "Kitchen"],
    indoorLocations: []
  },
  "SnacksBox": {
    id: "SnacksBox",
    name: "Snacks Box",
    category: "food",
    opens: 9,
    closes: 18,
    type: "destination",
    description: "Quick snacks and beverages outlet",
    facilities: ["Snacks Counter", "Beverages"],
    indoorLocations: []
  },
  "Auditorium": {
    id: "Auditorium",
    name: "Main Auditorium",
    category: "hall",
    opens: 9,
    closes: 17,
    type: "destination",
    description: "Main auditorium for events, seminars, and cultural programs",
    facilities: ["Stage", "Seating", "Audio/Visual Equipment"],
    indoorLocations: []
  },
  "OpenAuditorium": {
    id: "OpenAuditorium",
    name: "Open Auditorium",
    category: "hall",
    opens: 0,
    closes: 24,
    type: "destination",
    description: "Open-air auditorium for outdoor events",
    facilities: ["Open Stage", "Seating Area"],
    indoorLocations: []
  },
  "AcademicHall1": {
    id: "AcademicHall1",
    name: "Academic Hall 1",
    category: "hall",
    opens: 9,
    closes: 17,
    type: "destination",
    indoorLocations: []
  },
  "AcademicHall2": {
    id: "AcademicHall2",
    name: "Academic Hall 2",
    category: "hall",
    opens: 9,
    closes: 17,
    type: "destination",
    indoorLocations: []
  },
  "NewHall": {
    id: "NewHall",
    name: "New Hall",
    category: "hall",
    opens: 9,
    closes: 17,
    type: "destination",
    indoorLocations: []
  },
  "SeminarHall": {
    id: "SeminarHall",
    name: "Seminar Hall",
    category: "hall",
    opens: 9,
    closes: 17,
    type: "destination",
    description: "Seminar hall for presentations and workshops",
    facilities: ["Projector", "Seating", "Audio System"],
    indoorLocations: []
  },
  "TurfGround": {
    id: "TurfGround",
    name: "Turf Ground",
    category: "sport",
    opens: 6,
    closes: 20,
    type: "destination",
    description: "Artificial turf ground for football and other sports",
    facilities: ["Turf Field", "Floodlights"],
    indoorLocations: []
  },
  "KabaddaiGround": {
    id: "KabaddaiGround",
    name: "Kabaddi Ground",
    category: "sport",
    opens: 6,
    closes: 20,
    type: "destination",
    description: "Dedicated ground for kabaddi and outdoor sports",
    facilities: ["Sports Field"],
    indoorLocations: []
  },
  "TennisCourt": {
    id: "TennisCourt",
    name: "Tennis Court",
    category: "sport",
    opens: 6,
    closes: 20,
    type: "destination",
    description: "Tennis court for students and staff",
    facilities: ["Tennis Court", "Equipment Storage"],
    indoorLocations: []
  },
  "BasketBallCourt": {
    id: "BasketBallCourt",
    name: "Basketball Court",
    category: "sport",
    opens: 6,
    closes: 20,
    type: "destination",
    description: "Basketball court for students and staff",
    facilities: ["Court", "Hoops"],
    indoorLocations: []
  },
  "HockeyGround": {
    id: "HockeyGround",
    name: "Hockey Ground",
    category: "sport",
    opens: 6,
    closes: 20,
    type: "destination",
    description: "Hockey ground for practice and matches",
    facilities: ["Sports Field"],
    indoorLocations: []
  },
  "GirlsHostel": {
    id: "GirlsHostel",
    name: "Girls Hostel",
    category: "hostel",
    opens: 0,
    closes: 24,
    type: "destination",
    description: "Residential facility for female students",
    facilities: ["Rooms", "Common Areas", "Mess"],
    indoorLocations: []
  },
  "BoysHostel": {
    id: "BoysHostel",
    name: "Boys Hostel",
    category: "hostel",
    opens: 0,
    closes: 24,
    type: "destination",
    description: "Residential facility for male students",
    facilities: ["Rooms", "Common Areas", "Mess"],
    indoorLocations: []
  },
  "FirstYearHostel": {
    id: "FirstYearHostel",
    name: "First Year Hostel",
    category: "hostel",
    opens: 0,
    closes: 24,
    type: "destination",
    description: "Residential facility for first year students",
    facilities: ["Rooms", "Common Areas"],
    indoorLocations: []
  },
  "JBlockHostel": {
    id: "JBlockHostel",
    name: "J Block Hostel",
    category: "hostel",
    opens: 0,
    closes: 24,
    type: "destination",
    description: "J Block residential hostel",
    facilities: ["Rooms", "Common Areas"],
    indoorLocations: []
  },
  "Entrance": {
    id: "Entrance",
    name: "Main Entrance",
    category: "other",
    opens: 0,
    closes: 24,
    type: "destination",
    indoorLocations: []
  },
  "Exit": {
    id: "Exit",
    name: "Exit Gate",
    category: "other",
    opens: 0,
    closes: 24,
    type: "destination",
    indoorLocations: []
  },
  "C-Lab": {
    id: "C-Lab",
    name: "Computer Lab",
    category: "lab",
    opens: 9,
    closes: 17,
    type: "destination",
    description: "Computer laboratory with latest systems and software",
    facilities: ["Computers", "Software", "Internet"],
    indoorLocations: []
  },
  "NewPlacementCell": {
    id: "NewPlacementCell",
    name: "Placement Cell",
    category: "office",
    opens: 9,
    closes: 17,
    type: "destination",
    description: "Placement and career guidance office",
    facilities: ["Counseling", "Interview Rooms"],
    indoorLocations: []
  },
  "COE": {
    id: "COE",
    name: "COE",
    category: "office",
    opens: 9,
    closes: 17,
    type: "destination",
    description: "Controller of Examinations office",
    facilities: ["Exam Records", "Administration"],
    indoorLocations: []
  },
  "Store": {
    id: "Store",
    name: "Store",
    category: "other",
    opens: 9,
    closes: 17,
    type: "destination",
    description: "Campus store",
    facilities: ["Stationery", "Supplies"],
    indoorLocations: []
  },
  "Ragavendra": {
    id: "Ragavendra",
    name: "Ragavendra",
    category: "other",
    opens: 9,
    closes: 17,
    type: "destination",
    description: "Ragavendra store",
    indoorLocations: []
  },
  "KCEParking": {
    id: "KCEParking",
    name: "KCE Parking",
    category: "other",
    opens: 0,
    closes: 24,
    type: "destination",
    description: "Campus parking area",
    indoorLocations: []
  },
  "BusBay": {
    id: "BusBay",
    name: "Bus Bay",
    category: "other",
    opens: 0,
    closes: 24,
    type: "destination",
    description: "Campus bus stop and bay",
    indoorLocations: []
  },
  "PowerHose": {
    id: "PowerHose",
    name: "Power House",
    category: "other",
    opens: 0,
    closes: 24,
    type: "destination",
    description: "Campus power distribution facility",
    indoorLocations: []
  },
  // Merge indoor locations (rooms, labs, halls, faculty rooms)
  ...indoorLocationData
};

// Initialize dynamic service with static defaults
campusDataService.init({
  nodes: rawNodes,
  adjacency: rawAdjacency,
  locationData: rawLocationData,
  ENTRANCE_MAP: rawEntranceMap
});

// Create dynamic proxies so existing code and tests automatically receive live updates
export const nodes = new Proxy(rawNodes, {
  get(target, prop) {
    if (prop === '__isProxy') return true;
    const dynamic = campusDataService.getNodes();
    return (dynamic && prop in dynamic) ? dynamic[prop] : target[prop];
  },
  has(target, prop) {
    const dynamic = campusDataService.getNodes();
    return (dynamic && prop in dynamic) || prop in target;
  },
  ownKeys() {
    const dynamic = campusDataService.getNodes();
    return dynamic ? Reflect.ownKeys(dynamic) : Reflect.ownKeys(rawNodes);
  },
  getOwnPropertyDescriptor(target, prop) {
    const dynamic = campusDataService.getNodes();
    if (dynamic && prop in dynamic) {
      return { value: dynamic[prop], enumerable: true, configurable: true, writable: true };
    }
    return Reflect.getOwnPropertyDescriptor(target, prop);
  }
});

export const adjacency = new Proxy(rawAdjacency, {
  get(target, prop) {
    if (prop === '__isProxy') return true;
    const dynamic = campusDataService.getAdjacency();
    return (dynamic && prop in dynamic) ? dynamic[prop] : target[prop];
  },
  has(target, prop) {
    const dynamic = campusDataService.getAdjacency();
    return (dynamic && prop in dynamic) || prop in target;
  },
  ownKeys() {
    const dynamic = campusDataService.getAdjacency();
    return dynamic ? Reflect.ownKeys(dynamic) : Reflect.ownKeys(rawAdjacency);
  },
  getOwnPropertyDescriptor(target, prop) {
    const dynamic = campusDataService.getAdjacency();
    if (dynamic && prop in dynamic) {
      return { value: dynamic[prop], enumerable: true, configurable: true, writable: true };
    }
    return Reflect.getOwnPropertyDescriptor(target, prop);
  }
});

export const locationData = new Proxy(rawLocationData, {
  get(target, prop) {
    if (prop === '__isProxy') return true;
    const dynamic = campusDataService.getLocationData();
    return (dynamic && prop in dynamic) ? dynamic[prop] : target[prop];
  },
  has(target, prop) {
    const dynamic = campusDataService.getLocationData();
    return (dynamic && prop in dynamic) || prop in target;
  },
  ownKeys() {
    const dynamic = campusDataService.getLocationData();
    return dynamic ? Reflect.ownKeys(dynamic) : Reflect.ownKeys(rawLocationData);
  },
  getOwnPropertyDescriptor(target, prop) {
    const dynamic = campusDataService.getLocationData();
    if (dynamic && prop in dynamic) {
      return { value: dynamic[prop], enumerable: true, configurable: true, writable: true };
    }
    return Reflect.getOwnPropertyDescriptor(target, prop);
  }
});

export const ENTRANCE_MAP = new Proxy(rawEntranceMap, {
  get(target, prop) {
    if (prop === '__isProxy') return true;
    const dynamic = campusDataService.getEntranceMap();
    return (dynamic && prop in dynamic) ? dynamic[prop] : target[prop];
  },
  has(target, prop) {
    const dynamic = campusDataService.getEntranceMap();
    return (dynamic && prop in dynamic) || prop in target;
  },
  ownKeys() {
    const dynamic = campusDataService.getEntranceMap();
    return dynamic ? Reflect.ownKeys(dynamic) : Reflect.ownKeys(rawEntranceMap);
  },
  getOwnPropertyDescriptor(target, prop) {
    const dynamic = campusDataService.getEntranceMap();
    if (dynamic && prop in dynamic) {
      return { value: dynamic[prop], enumerable: true, configurable: true, writable: true };
    }
    return Reflect.getOwnPropertyDescriptor(target, prop);
  }
});

export const getEntranceNode = (destId) => {
  return campusDataService.getEntranceNode(destId);
};