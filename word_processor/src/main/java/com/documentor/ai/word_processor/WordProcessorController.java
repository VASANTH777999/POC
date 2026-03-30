package com.documentor.ai.word_processor;

import org.docx4j.convert.out.HTMLSettings;
import org.docx4j.convert.out.html.HTMLConversionImageHandler;
import org.docx4j.openpackaging.packages.WordprocessingMLPackage;
import org.docx4j.Docx4J;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;


import java.io.*;
import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/convert")
public class WordProcessorController {

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public Map<String, String> convertDocxToHtml(@RequestParam("file") MultipartFile file) throws Exception {
        if (file.isEmpty() || !file.getOriginalFilename().endsWith(".docx")) {
            // Return error message in JSON
            return Collections.singletonMap("error", "Invalid file. Please upload a .docx file.");
        }

        InputStream inputStream = file.getInputStream();
        WordprocessingMLPackage wordMLPackage = WordprocessingMLPackage.load(inputStream);

        HTMLSettings htmlSettings = Docx4J.createHTMLSettings();
        htmlSettings.setWmlPackage(wordMLPackage);

        ByteArrayOutputStream htmlOutStream = new ByteArrayOutputStream();
        Docx4J.toHTML(htmlSettings, htmlOutStream, Docx4J.FLAG_EXPORT_PREFER_XSL);

        String html = htmlOutStream.toString("UTF-8");

        return Collections.singletonMap("html", html);
    }

    @PostMapping(value = "/download-html", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<byte[]> downloadHtmlFile(@RequestParam("file") MultipartFile file) throws Exception {
        if (file.isEmpty() || !file.getOriginalFilename().endsWith(".docx")) {
            return ResponseEntity.badRequest().body("Invalid file. Please upload a .docx file.".getBytes());
        }

        InputStream inputStream = file.getInputStream();
        WordprocessingMLPackage wordMLPackage = WordprocessingMLPackage.load(inputStream);

        HTMLSettings htmlSettings = Docx4J.createHTMLSettings();
        htmlSettings.setImageDirPath("");
        htmlSettings.setWmlPackage(wordMLPackage);

        ByteArrayOutputStream htmlOutStream = new ByteArrayOutputStream();
        Docx4J.toHTML(htmlSettings, htmlOutStream, Docx4J.FLAG_EXPORT_PREFER_XSL);

        byte[] htmlBytes = htmlOutStream.toByteArray();

        HttpHeaders headers = new HttpHeaders();
        headers.add(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=converted.html");
        headers.add(HttpHeaders.CONTENT_TYPE, "text/html; charset=UTF-8");

        return ResponseEntity.ok()
                .headers(headers)

                .body(htmlBytes);
    }
}

