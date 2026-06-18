package com.aiprep.resume;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import java.io.IOException;
import java.io.InputStream;

@Service
public class PdfTextExtractorService {

    private static final Logger logger = LoggerFactory.getLogger(PdfTextExtractorService.class);

    public String extractTextFromPdf(InputStream inputStream) throws IOException {
        logger.info("Starting text extraction from PDF stream using PDFBox...");
        try (PDDocument document = Loader.loadPDF(inputStream.readAllBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            logger.info("PDF text extraction completed. Character count: {}", text.length());
            return text;
        } catch (Exception e) {
            logger.error("Failed to extract text from PDF", e);
            throw new IOException("Error parsing PDF file: " + e.getMessage(), e);
        }
    }
}
