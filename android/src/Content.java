package io.github.albertbidjeke.soma;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import java.util.zip.GZIPInputStream;

final class Content {
    final int revision;
    final String html;
    private Content(int revision, String html) {
        this.revision = revision;
        this.html = html;
    }

    static byte[] read(InputStream source, int max) throws IOException {
        try (InputStream in = source; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            for (int count; (count = in.read(buffer)) != -1;) {
                if (out.size() + count > max) throw new IOException("Size limit");
                out.write(buffer, 0, count);
            }
            return out.toByteArray();
        }
    }

    static Content verify(byte[] data, byte[] publicKey) throws Exception {
        int size = data.length - 384;
        if (size <= 11) throw new IOException("Incomplete content");
        Signature signature = Signature.getInstance("SHA256withRSA");
        signature.initVerify(KeyFactory.getInstance("RSA").generatePublic(
            new X509EncodedKeySpec(publicKey)));
        signature.update(data, 0, size);
        if (!signature.verify(data, size, 384)) throw new SignatureException();
        DataInputStream in = new DataInputStream(new ByteArrayInputStream(data, 0, size));
        byte[] magic = new byte[7];
        in.readFully(magic);
        if (!"SOMA-1\n".equals(new String(magic, StandardCharsets.US_ASCII))) throw new IOException("Format");
        int revision = in.readInt();
        byte[] page = read(new GZIPInputStream(in), 4 * 1024 * 1024);
        return new Content(revision, new String(page, StandardCharsets.UTF_8));
    }
}
