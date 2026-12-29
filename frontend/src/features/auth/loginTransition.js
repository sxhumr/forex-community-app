import { createContext, useContext } from "react";

export const LoginTransitionContext = createContext(() => {});

/** Returns a function that plays the login transition once. Call it only after a successful login. */
export const useLoginTransition = () => useContext(LoginTransitionContext);
