import UploadFileIcon from "@mui/icons-material/UploadFile";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import BarChartIcon from "@mui/icons-material/BarChart";
import ShoppingBasketIcon from "@mui/icons-material/ShoppingBasket";
import FolderCopyIcon from "@mui/icons-material/FolderCopy";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import DeleteIcon from "@mui/icons-material/Delete";
import MovieIcon from "@mui/icons-material/Movie";
import LayersSharp from "@mui/icons-material/LayersSharp";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import GoogleIcon from "@mui/icons-material/Google";
import HistoryIcon from "@mui/icons-material/History";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import { Person4 } from "@mui/icons-material";

//** react icons
import { HiStatusOnline } from "react-icons/hi";
import { FaPrint, FaTag, FaFileExcel } from "react-icons/fa";
import { FaDumpster } from "react-icons/fa";
import { IoMail } from "react-icons/io5";
import { LuBookCopy } from "react-icons/lu";
import { IoPeopleOutline } from "react-icons/io5";
import { RiKeyboardLine } from "react-icons/ri";
import { IoNewspaperOutline } from "react-icons/io5";
import { useContext } from "react";
import { ResearchContext } from "../../context/ContextProvider";
import { SiElasticsearch } from "react-icons/si";

export const useNavList = () => {
  const { screenPermissions } = useContext(ResearchContext);
  const navList = [
    ...(screenPermissions["QC1-Online"]
      ? [
        {
          id: 1,
          title: "QC1 Online",
          path: "/qc1/online",
          icon: <HiStatusOnline />,
          group: "Research",
        },
      ]
      : []),
    ...(screenPermissions["QC1-Print"]
      ? [
        {
          id: 2,
          title: "QC1 Print",
          path: "/qc1/print",
          icon: <FaPrint fontSize={"20px"} />,
          group: "Research",
        },
      ]
      : []),
    ...(screenPermissions["PrintSimilarArticles"]
      ? [
        {
          id: 3,
          title: "PrintSimilarArticles",
          path: "/qc1/print-similar-articles",
          icon: <FaPrint fontSize={"20px"} />,
          group: "Research",
        },
      ]
      : []),
    ...(screenPermissions["Online-QC2"]
      ? [
        {
          id: 4,
          title: "QC2 Online",
          path: "/qc2/online",
          icon: <HiStatusOnline fontSize={"20px"} />,
          group: "Research",
        },
      ]
      : []),
    ...(screenPermissions["Print-QC2"]
      ? [
        {
          id: 5,
          title: "QC2 Print",
          path: "/qc2/print",
          icon: <FaPrint fontSize={"20px"} />,
          group: "Research",
        },
      ]
      : []),
    ...(screenPermissions.BulkTagging
      ? [
        {
          id: 6,
          title: "Bulk Tagging",
          path: "/bulk-tagging",
          icon: <FaTag fontSize={"20px"} />,
          group: "Research",
        },
      ]
      : []),
    ...(screenPermissions.Dump
      ? [
        {
          id: 6,
          title: "Dump",
          path: "/dump",
          icon: <FaDumpster fontSize={"20px"} />,
          group: "Scrapping/Data Upload",
        },
      ]
      : []),
    ...(screenPermissions["Manual-upload"]
      ? [
        {
          id: 7,
          title: "Manual Upload",
          path: "/manual-upload",
          icon: <UploadFileIcon />,
          group: "Scrapping/Data Upload",
        },
      ]
      : []),
    ...(screenPermissions["Non-Tagged"]
      ? [
        {
          id: 8,
          title: "Non Tagged",
          path: "/non-tagged",
          icon: <BookmarkBorderIcon />,
          group: "Scrapping/Data Upload",
        },
      ]
      : []),
    ...(screenPermissions.Slicing
      ? [
        {
          id: 19,
          title: "Slicing",
          path: "/slicing",
          icon: <LayersSharp />,
        },
      ]
      : []),

    ...(screenPermissions.Analytics
      ? [
        {
          id: 9,
          title: "Analytics",
          path: "/analytics",
          icon: <BarChartIcon />,
          group: "Users Specific",
        },
      ]
      : []),
    ...(screenPermissions.Master
      ? [
        {
          id: 10,
          title: "Masters",
          path: "/masters",
          icon: <ShoppingBasketIcon />,
          group: "Users Specific",
        },
      ]
      : []),
    ...(screenPermissions.CopyArticles
      ? [
        {
          id: 11,
          title: "Copy Articles",
          path: "/copy-articles",
          icon: <FolderCopyIcon />,
        },
      ]
      : []),
    ...(screenPermissions.CompanySlicing
      ? [
        {
          id: 12,
          title: "Company Slicing",
          path: "/company-slicing",
          icon: <LuBookCopy />,
        },
      ]
      : []),
    ...(screenPermissions.MailerScheduler
      ? [
        {
          id: 13,
          title: "Mailer Schedular",
          path: "/online-mailer-schedular",
          icon: <IoMail fontSize={"20px"} />,
          group: "Users Specific",
        },
      ]
      : []),
    ...(screenPermissions.WhatsappContact
      ? [
        {
          id: 14,
          title: "Whatsapp Contact",
          path: "/whatsapp-contact",
          icon: <WhatsAppIcon />,
          group: "Users Specific",
        },
      ]
      : []),
    ...(screenPermissions.ClientMaster
      ? [
        {
          id: 15,
          title: "Client Master",
          path: "/client-master",
          icon: <IoPeopleOutline />,
          group: "Users Specific",
        },
      ]
      : []),
    ...(screenPermissions.BooleanKeyword
      ? [
        {
          id: 16,
          title: "Boolean Keyword",
          path: "/boolean-keyword",
          icon: <RiKeyboardLine />,
          group: "Users Specific",
        },
      ]
      : []),
    ...(screenPermissions.GoogleSearchKeyword
      ? [
        {
          id: 20,
          title: "Google Keyword",
          path: "/google-search-keyword",
          icon: <GoogleIcon />,
          group: "Users Specific",
        },
      ]
      : []),
    ...(screenPermissions.DeletePrintArticles
      ? [
        {
          id: 17,
          title: "Delete Print Articles",
          path: "/delete-print-articles",
          icon: <DeleteIcon />,
        },
      ]
      : []),
    ...(screenPermissions.MagazineStitch
      ? [
        {
          id: 18,
          title: "Magazine Stitch",
          path: "/magazine-stitch",
          icon: <IoNewspaperOutline />,
        },
      ]
      : []),
    ...(screenPermissions.SocialMedia
      ? [
        {
          id: 19,
          title: "Social Media",
          path: "/social-media",
          icon: <MovieIcon />,
          group: "Users Specific",
        },
      ]
      : []),
    ...(screenPermissions.ManualSendMail
      ? [
        {
          id: 19,
          title: "Manual Send Mail",
          path: "/manual-send-mail",
          icon: <MailOutlineIcon />,
          group: "Users Specific",
        },
      ]
      : []),
    ...(screenPermissions.AdhocUploadDump
      ? [
        {
          id: 19,
          title: "Adhoc Upload/Dump",
          path: "/adhoc-upload-dump",
          icon: <FaDumpster fontSize={"20px"} />,
          group: "Scrapping/Data Upload",
        },
      ]
      : []),
    ...(screenPermissions.UserReports
      ? [
        {
          id: 19,
          title: "Reports",
          path: "/reports",
          icon: <Person4 />,
          group: "Users Specific",
        },
      ]
      : []),
    ...(screenPermissions.BackTrack
      ? [
        {
          id: 21,
          title: "BackTrack",
          path: "/backtrack",
          icon: <HistoryIcon />,
          group: "Users Specific",
        },
      ]
      : []),
    ...(screenPermissions.ElasticArticles
      ? [
        {
          id: 22,
          title: "Elastic Article Diagnostics",
          path: "/elastic/articles",
          icon: <SiElasticsearch />,
          group: "Diagnostics",
        },
      ]
      : []),
    ...(screenPermissions.Workflows
      ? [
        {
          id: 23,
          title: "Workflows",
          path: "/workflows",
          icon: <PlayArrowIcon />,
          group: "Users Specific",
        },
      ]
      : []),
    ...(screenPermissions.ExcelCollation
      ? [
        {
          id: 24,
          title: "Excel Collation",
          path: "/excel-collation",
          icon: <FaFileExcel fontSize={"20px"} />,
          group: "Users Specific",
          isExternal: true,
        },
      ]
      : []),
    ...(screenPermissions.EmailManagement
      ? [
        {
          id: 25,
          title: "Email Management",
          path: "/email-management",
          icon: <MailOutlineIcon />,
          group: "Users Specific",
        },
      ]
      : []),
  ];

  return { navList };
};
