package io.github.albertbidjeke.soma;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.security.SignatureException;

public final class VerifyChannel {
    public static void main(String[] args) throws Exception {
        byte[] publicKey = Files.readAllBytes(Paths.get("android/updates.der"));
        byte[] packet = Files.readAllBytes(Paths.get(args[0]));
        Content page = Content.verify(packet, publicKey);
        if (page.revision < 1 || !page.html.contains("SomaAndroid/"))
            throw new AssertionError("Missing content");
        for (int index : new int[] {10, 100, packet.length - 1}) {
            packet[index] ^= 1;
            try {
                Content.verify(packet, publicKey);
                throw new AssertionError("Accepted modified packet");
            } catch (SignatureException expected) {
                packet[index] ^= 1;
            }
        }
        System.out.println("Verified revision " + page.revision + ". Rejected changes to revision, content and signature.");
    }
}
