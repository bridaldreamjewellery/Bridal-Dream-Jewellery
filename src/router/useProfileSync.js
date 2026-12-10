import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setProfile } from "../store/features/userSlice";

export default function useProfileSync(profile) {
  const dispatch = useDispatch();

  useEffect(() => {
    if (profile) {
      dispatch(setProfile(profile));
    }
  }, [dispatch, profile]);
}
