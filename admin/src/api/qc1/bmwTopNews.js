import axiosInstanceJobServer from "../../../axiosJobServer";
import axiosInstance from "../../../axiosInstanceElastic";

/**
 * Send BMW Top News request
 * @param {Object} payload - The payload containing clientId, mediaType, subject, recipients, etc.
 * @returns {Promise} Axios response
 */
export const sendBmwTopNews = async (payload) => {
  const endpoint = `/bmw-top-news/send`;

  const response = await axiosInstanceJobServer.post(endpoint, payload);
  return response;
};

/**
 * Scrape article from link
 * @param {string} link - The article URL to scrape
 * @returns {Promise} Axios response
 */
export const scrapeArticle = async (link) => {
  const endpoint = `/allsearch/scrape`;

  const response = await axiosInstance.post(endpoint, {
    skipPublicationCheck: true,
    url: link,
  });
  return response;
};
