import { Button, Container, Paper, Typography } from "@mui/material";
import { Box } from "@mui/system";
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <Container
      sx={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "transparent",
      }}
    >
      <Paper
        sx={{
          p: 5,
          borderRadius: "12px",
          textAlign: "center",
          maxWidth: 500,
          boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
          backgroundImage: "linear-gradient(135deg, var(--muted), var(--background))",
        }}
      >
        <Typography
          variant="h1"
          component="h1"
          fontWeight="bold"
          color="primary"
          sx={{ fontSize: "3rem", mb: 2 }}
        >
          404
        </Typography>
        <Typography variant="h5" color="textSecondary" sx={{ mb: 4 }}>
          Oops! The page you're looking for doesn't exist.
        </Typography>
        <Typography variant="body1" color="textSecondary" sx={{ mb: 4 }}>
          It seems we can’t find what you’re looking for. Try returning to the
          homepage.
        </Typography>
        <Box sx={{ mt: 2 }}>
          <Button
            size="small"
            variant="contained"
            color="primary"
            component={Link}
            to="/"
            sx={{
              backgroundColor: "primary",

              fontSize: "1rem",
            }}
          >
            Go Home
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default NotFound;
