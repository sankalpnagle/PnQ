import PropTypes from "prop-types";
import { motion } from "framer-motion";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  useTheme,
  Box,
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import axiosInstance from "../../../axiosConfig";
import axios from "axios";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { format } from "date-fns";
import { BACKGROUND_COLORS } from "../../constants/colors";

// Reusable button
const DialogButton = ({ onClick, children, ...rest }) => (
  <Button size="small" variant="outlined" onClick={onClick} {...rest}>
    {children}
  </Button>
);

DialogButton.propTypes = {
  onClick: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};

const PrintView = ({ open, handleClose, articleData }) => {
  const logoUrl = "/pq.png";
  const theme = useTheme();
  const [logoDetails, setLogoDetails] = useState({
    fileContent: null,
    status: false,
  });
  const [pdfUrl, setPdfUrl] = useState(null);

  const handlePrint = () => {
    window.print();
  };

  // * fetch publication logo
  useEffect(() => {
    const fetchPublicationLogo = async () => {
      try {
        const response = await axiosInstance.get(
          `/fetchLogoFile?pubGroupId=${articleData?.pubGroupId}`
        );
        if (response.data.status) {
          const base64Image = `data:image/png;base64,${response.data.fileContent}`;
          setLogoDetails({
            fileContent: base64Image,
            status: true,
          });
        } else {
          setLogoDetails({
            fileContent: response.data.text,
            status: false,
          });
        }
      } catch (error) {
        console.error(
          `Error while fetching publication logo: ${error.message}`
        );
      }
    };

    if (articleData?.pubGroupId) {
      fetchPublicationLogo();
    }
  }, [articleData?.pubGroupId]);

  // * fetching jpg data
  const fetchImageBytes = async (imageUrl) => {
    try {
      const res = await fetch(imageUrl);
      const buffer = await res.arrayBuffer();
      return new Uint8Array(buffer);
    } catch (error) {
      console.error("Error fetching the image bytes:", error);
      return null;
    }
  };

  const createPDF = useCallback(async () => {
    if (!articleData) return;

    try {
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage();
      const { width, height } = page.getSize();
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

      try {
        // Top-left logo
        const logoImageBytes = await fetchImageBytes(logoUrl);
        const logoImage = await pdfDoc.embedJpg(logoImageBytes);
        const logoWidth = 50;
        const logoHeight = (logoImage.height / logoImage.width) * logoWidth;

        page.drawImage(logoImage, {
          x: 10,
          y: height - logoHeight - 10,
          width: logoWidth,
          height: logoHeight,
        });

        // Top-right logo
        page.drawImage(logoImage, {
          x: width - logoWidth - 10,
          y: height - logoHeight - 10,
          width: logoWidth,
          height: logoHeight,
        });

        // Middle logo logic
        let middleLogoHeight = 0;
        if (logoDetails.status) {
          try {
            if (logoDetails.fileContent) {
              const middleLogoBytes = await axios
                .get(logoDetails.fileContent, { responseType: "arraybuffer" })
                .then((res) => res.data);
              const middleLogoImage = await pdfDoc.embedJpg(middleLogoBytes);

              const logoAspectRatio =
                middleLogoImage.width / middleLogoImage.height;
              middleLogoHeight = Math.min(
                50,
                Math.max(25, middleLogoImage.height)
              );
              const middleLogoWidth = middleLogoHeight * logoAspectRatio;

              const middleLogoX = (width - middleLogoWidth) / 2;
              const middleLogoY = height - middleLogoHeight - 50;

              page.drawImage(middleLogoImage, {
                x: middleLogoX,
                y: middleLogoY,
                width: middleLogoWidth,
                height: middleLogoHeight,
              });
            }
          } catch (error) {
            console.error("Error embedding middle logo:", error);
          }
        } else {
          const text = logoDetails.fileContent;

          const textOptions = {
            size: 22,
            font: helveticaFont,
          };

          const textWidth = helveticaFont.widthOfTextAtSize(
            text,
            textOptions.size
          );
          const textX = (width - textWidth) / 2;

          const bottomMargin = 5; // Bottom margin,
          const topMargin = 20; // Top margin

          const textY = height - 40 + bottomMargin - topMargin; // Adjust textY for margin

          page.drawText(text, { x: textX, y: textY, ...textOptions });
        }

        // Format and draw details text (below the middle logo)
        const formattedDetails = `${
          articleData?.articleDate
            ? format(new Date(articleData.articleDate), "EEE, dd MMM yyyy")
            : ""
        }; ${articleData?.publicationType} - ${
          articleData?.publicationName
        }; Size: ${articleData?.space}; Circulation: ${
          articleData?.circulation
        }; Page: ${articleData?.pageNumber}`;

        const textOptions = {
          size: 9,
          font: helveticaFont,
          color: rgb(0, 0, 139 / 255),
        };

        const textWidth = helveticaFont.widthOfTextAtSize(
          formattedDetails,
          textOptions.size
        );
        const textX = (width - textWidth) / 2;
        const textY = height - middleLogoHeight - 65;

        page.drawText(formattedDetails, {
          x: textX,
          y: textY,
          ...textOptions,
        });

        // Draw article image (below the formatted details)
        const imageUrl = articleData.JPGPATH;
        const imageBytes = await axios
          .get(imageUrl, { responseType: "arraybuffer" })
          .then((res) => res.data);
        const embeddedImage = await pdfDoc.embedJpg(imageBytes);
        const imageWidth = width * 0.8;
        const imageHeight =
          (embeddedImage.height / embeddedImage.width) * imageWidth;

        page.drawImage(embeddedImage, {
          x: (width - imageWidth) / 2,
          y: textY - imageHeight - 5, // Image is placed below the text
          width: imageWidth,
          height: imageHeight,
        });

        // Serialize the PDF
        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: "application/pdf" });
        const pdfUrl = URL.createObjectURL(blob);
        setPdfUrl(pdfUrl);

        return () => URL.revokeObjectURL(pdfUrl);
      } catch (error) {
        console.error("Error generating PDF:", error);
        setPdfUrl("");
      }
    } catch (error) {
      console.error("Error fetching logo:", error.message);
    }
  }, [articleData, logoDetails]);

  useEffect(() => {
    createPDF();
  }, [createPDF]);

  return (
    <>
      {/* Print CSS to hide everything except #print-section */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            #print-section, #print-section * {
              visibility: visible;
            }
            #print-section {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              padding: 20px;
              background: white;
              color: black;
            }
          }
        `}
      </style>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <DialogTitle
            sx={{
              background: theme.palette.primary.main,
              color: BACKGROUND_COLORS.white,
              fontWeight: "bold",
              textAlign: "center",
            }}
          >
            Print View
          </DialogTitle>

          <DialogContent>
            <Box id="print-section" sx={{ mt: 2 }}>
              <DialogContent>
                {pdfUrl && (
                  <iframe
                    src={pdfUrl}
                    frameBorder="0"
                    style={{ width: "100%", height: "400px" }}
                    title="PDF Preview"
                  />
                )}
                <img src="/pq.png" alt="logo" height={300} width={300} />
              </DialogContent>
            </Box>
          </DialogContent>

          <DialogActions sx={{ justifyContent: "end", px: 3, pb: 2 }}>
            <DialogButton onClick={handleClose} color="primary">
              Close
            </DialogButton>
            <DialogButton onClick={handlePrint} variant="contained">
              Print
            </DialogButton>
          </DialogActions>
        </motion.div>
      </Dialog>
    </>
  );
};

PrintView.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  articleData: PropTypes.shape({
    pubGroupId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    articleDate: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.instanceOf(Date),
    ]),
    publicationType: PropTypes.string,
    publicationName: PropTypes.string,
    space: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    circulation: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    pageNumber: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    JPGPATH: PropTypes.string,
  }),
};

export default PrintView;
