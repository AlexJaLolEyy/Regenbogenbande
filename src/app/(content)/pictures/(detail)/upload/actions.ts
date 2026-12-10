"use server"

import { checkUploadPermission } from '@/src/lib/auth-utils';
import { addPicture } from '@/src/lib/db/mutations/pictures';
import { PictureActionInput, parsePictureActionToBackend } from '@/src/lib/utils/picture-utils';
import { assertOwnStorageUrl } from '@/src/lib/storage-adapter';
import { asRoute } from '@/src/lib/routes';
import { redirect } from 'next/navigation';

/**
 * Creates a picture in the database after file upload
 * Note: picture parameter should NOT contain File objects
 */
export async function createPicture(picture: PictureActionInput, imagePath: string, thumbnailPath?: string) {
    const session = await checkUploadPermission();

    if (!picture.categoryId) {
        throw new Error("categoryId is required");
    }

    assertOwnStorageUrl(imagePath);
    assertOwnStorageUrl(thumbnailPath, true);

    // Always attribute to the signed-in user (client-supplied uploadedBy is ignored)
    picture.uploadedBy = {
        id: session.user.id,
        username: session.user.name,
        profilePicture: session.user.image || null,
        status: 'ACTIVE'
    };

    // Parse and convert using extracted utility
    const pictureData = await parsePictureActionToBackend(picture, imagePath, thumbnailPath);

    // Add to database
    const createdPicture = await addPicture(pictureData);

    // Redirect to the picture detail page
    redirect(asRoute(`/pictures/${createdPicture.id}/`));
}
