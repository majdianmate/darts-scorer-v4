import { defineErrors, type ErrorOf } from '#/lib/errors/define-errors'

/** A profil, az onboarding és a profilkép hibái. A foglalt felhasználónév hibája a `username` mezőhöz kötődik, így az űrlap a mező alatt mutatja. */
export const ProfileError = defineErrors(
  'Profile',
  {
    NOT_FOUND: 'Profile not found.',
    USERNAME_TAKEN: 'That username is taken.',
    ALREADY_ONBOARDED: 'Your profile is already set up.',
    INVALID_FILE_TYPE: 'Please choose a JPG, PNG or WebP image.',
    FILE_TOO_LARGE: 'The image is too large (max 5 MB).',
    IMAGE_UNREADABLE: 'This image could not be processed.',
    UPLOAD_FAILED: 'Could not upload the image. Please try again.',
    INVALID_AVATAR: 'That is not a valid profile picture.',
  },
  { fields: { USERNAME_TAKEN: 'username' } },
)
export type ProfileError = ErrorOf<typeof ProfileError>