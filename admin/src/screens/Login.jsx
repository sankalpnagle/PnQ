import { useContext, useState } from "react";
import { motion } from "framer-motion";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import { makeStyles } from "@mui/styles";
import { ResearchContext } from "../context/ContextProvider";
import { useNavigate } from "react-router-dom";
import { CircularProgress, IconButton, InputAdornment } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { FaLongArrowAltRight } from "react-icons/fa";
import { getAuthentication } from "../api/auth/auth";
import { snack } from "../@core/providers/SnackProvider";

const useStyles = makeStyles(() => ({
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    boxShadow: "0px 0px 10px rgba(0, 0, 0, 0.1)",
    borderRadius: "3px",
  },
  form: {
    padding: "20px",
    borderRadius: "8px",
  },
  button: {
    color: "primary",
    marginTop: "1rem",
  },
}));

const Login = () => {
  const classes = useStyles();
  const {
    keepMeBack,
    name,
    setName,
    password,
    setPassword,
    setUserToken,
    setScreenPermissions,
    setPermissionLoading,
  } = useContext(ResearchContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleClickShowPassword = () => {
    setShowPassword((prev) => !prev);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setPermissionLoading(true);
    try {
      setLoading(true);
      const res = await getAuthentication(name, password);
      const data = JSON.parse(res.config.data);
      const loginName = data.loginName;
      if (res.status === 200) {
        localStorage.setItem("user", res.data.accessToken);
        const screen_access = res.data.screenAccess;
        localStorage.setItem("sweetName", name);
        sessionStorage.setItem("prmsn", JSON.stringify(screen_access));
        sessionStorage.setItem("user", true);
        setUserToken(localStorage.getItem("user"));
        const activeSettings = JSON.parse(localStorage.getItem("common")) || {};

        localStorage.setItem(
          "common",
          JSON.stringify({
            ...activeSettings,
            filterPosition: activeSettings?.filterPosition || "top",
            notificationSound: activeSettings?.notificationSound || "on",
          })
        );
        const permissionData = sessionStorage.getItem("prmsn");

        const parsedPermissions = JSON.parse(permissionData);
        const mappedPermissions = Object.fromEntries(
          Object.entries(parsedPermissions).map(([key, value]) => [
            key,
            value === "Yes",
          ])
        );
        const greenFlag = Object.values(mappedPermissions).some(
          (permission) => permission
        );
        setScreenPermissions(mappedPermissions);

        if (greenFlag) {
          sessionStorage.setItem("userName", loginName);
          if (keepMeBack) {
            const localPath = localStorage.getItem("whereIWas");
            if (localPath !== "/login" && localPath !== null) {
              navigate(localPath);
            } else {
              navigate("/");
            }
          } else {
            navigate("/");
          }
          snack.success(`Welcome ${loginName}`);
        } else {
          localStorage.removeItem("user");
          throw new Error();
        }
      }
    } catch (error) {
      console.log(error);
      snack.error("Name or Password Not match with our Records.");
    } finally {
      setPermissionLoading(false);
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: "easeInOut" }}
    >
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`${classes.container} shadow-xl`}
        >
          <Box
            sx={{
              background: "none",
              backdropFilter: "blur(5px)",
              borderRadius: "16px",
              boxShadow: "0px 10px 20px rgba(0, 0, 0, 0.2)",
              padding: "2rem",
              textAlign: "center",
              position: "absolute",
              minWidth: 400,
            }}
          >
            <Box
              display={"flex"}
              alignItems={"center"}
              justifyContent={"center"}
              height={70}
            >
              <motion.img
                src="./pq.png"
                alt="logo"
                height={70}
                width={"100%"}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
                loading="lazy"
              />
            </Box>

            <form onSubmit={handleSubmit} className={classes.form}>
              <TextField
                id="name"
                label="Name"
                variant="outlined"
                margin="normal"
                size="small"
                fullWidth
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                id="password"
                label="Password"
                type={showPassword ? "text" : "password"}
                variant="outlined"
                margin="normal"
                size="small"
                fullWidth
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onCopy={(e) => e.preventDefault()}
                onCut={(e) => e.preventDefault()}
                onContextMenu={(e) => e.preventDefault()}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={handleClickShowPassword}
                        onMouseDown={handleMouseDownPassword}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                type="submit"
                variant={loading ? "outlined" : "contained"}
                disabled={loading}
                fullWidth
                className={classes.button}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  color: loading ? "primary" : "white",
                  marginTop: "1rem",
                }}
              >
                {loading && <CircularProgress size={"1em"} />}
                Continue <FaLongArrowAltRight />
              </Button>
            </form>
          </Box>
        </motion.div>
      </Box>
    </motion.div>
  );
};

export default Login;
