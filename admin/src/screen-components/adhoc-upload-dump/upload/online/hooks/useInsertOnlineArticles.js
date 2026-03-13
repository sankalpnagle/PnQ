import { useState } from "react";
import { insertOnlineAdhoc } from "../../../../../api/adhocUploadDump/upload/online";
import { formatMediaDate } from "../../../../../utils/formatMediaDate";

function getSubdomainName(url) {
  // Parse the URL
  const parsed = new URL(url);
  // Get the hostname (like netloc in Python)
  let domain = parsed.hostname;
  // Remove leading "www." if present
  if (domain.startsWith("www.")) {
    domain = domain.slice(4);
  }
  return domain;
}

const useInsertOnlineArticles = () => {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (articles, setData, setSnackbar, setArticles) => {
    try {
      setLoading(true);
      const requestData = articles.map((article) => ({
        headline: article.headline,
        content: article.content,
        summary: article.summary,
        link: article.link,
        tags: article.tags,
        publication: getSubdomainName(article.link),
        defaultCompanyId: article.company,
        languageCode: article.languageCode,
        date: formatMediaDate(article.date, "online"),
      }));

      const response = await insertOnlineAdhoc(requestData);

      if (response?.processStatus?.statusCode === 1) {
        setData(response.data || []);
        setSnackbar({
          open: true,
          message: response.processStatus.message,
          severity: "success",
        });
        setArticles([]);
      } else {
        setSnackbar({
          open: true,
          message: response?.apiStatus?.message || "Upload failed",
          severity: "error",
        });
      }
    } catch (error) {
      console.error(error);
      setSnackbar({
        open: true,
        message: "Something went wrong.",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };
  return { loading, handleSubmit };
};

export default useInsertOnlineArticles;
