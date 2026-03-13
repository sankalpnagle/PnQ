const PerceptionLogo = () => {
  return (
    <img
      src="/pq.png"
      alt="Perception Logo"
      style={{
        width: 300,
        height: "auto",
        filter: "brightness(0) invert(1)", // Makes the image white
        opacity: 0.95,
      }}
    />
  );
};

export default PerceptionLogo;
