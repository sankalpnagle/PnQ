import { Fab } from "@mui/material";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";

const scrollAmount = 300;
const HorizontalScrollar = ({ scrollContainerRef }) => {
  const handleScrollRight = () => {
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const handleScrollLeft = () => {
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollBy({
        left: -scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <>
      <Fab
        color="primary"
        size="small"
        onClick={handleScrollLeft}
        sx={{
          position: "absolute",
          bottom: 16,
          right: 72,
          zIndex: 1000,
        }}
        aria-label="scroll left"
      >
        <KeyboardArrowLeftIcon />
      </Fab>
      <Fab
        color="primary"
        size="small"
        onClick={handleScrollRight}
        sx={{
          position: "absolute",
          bottom: 16,
          right: 16,
          zIndex: 1000,
        }}
        aria-label="scroll right"
      >
        <KeyboardArrowRightIcon />
      </Fab>
    </>
  );
};

export default HorizontalScrollar;
