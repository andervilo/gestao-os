package com.gestao.os.service;

import com.gestao.os.model.entity.Part;
import com.gestao.os.model.entity.PartUsage;
import com.gestao.os.model.entity.ServiceOrder;
import com.gestao.os.model.enums.ServiceOrderStatus;
import com.gestao.os.repository.PartRepository;
import com.gestao.os.repository.PartUsageRepository;
import com.gestao.os.repository.ServiceOrderRepository;
import com.gestao.os.repository.spec.ServiceOrderSpec;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportService {

    private final ServiceOrderRepository soRepo;
    private final PartRepository partRepo;
    private final PartUsageRepository partUsageRepo;

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    // ---- PDF: Relatório de Ordens de Serviço ----
    public byte[] generateServiceOrderReportPdf(LocalDateTime from, LocalDateTime to) {
        List<ServiceOrder> orders = soRepo.findAll(
                ServiceOrderSpec.build(null, null, null, null, null, null, from, to),
                Pageable.unpaged()).getContent();

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try {
            PdfDocument pdf = new PdfDocument(new PdfWriter(baos));
            Document doc = new Document(pdf);
            doc.add(new Paragraph("Relatório de Ordens de Serviço").setBold().setFontSize(16));
            doc.add(new Paragraph("Período: " + from.format(FMT) + " a " + to.format(FMT)));

            Table table = new Table(new float[] { 100, 150, 150, 80, 80 });
            table.addHeaderCell("Nº OS");
            table.addHeaderCell("Cliente");
            table.addHeaderCell("Veículo");
            table.addHeaderCell("Status");
            table.addHeaderCell("Total");
            for (ServiceOrder so : orders) {
                table.addCell(so.getOrderNumber());
                table.addCell(so.getCustomer().getName());
                table.addCell(so.getVehicle().getLicensePlate().getValue());
                table.addCell(so.getStatus().name());
                table.addCell("R$ " + so.getTotalAmount().toPlainString());
            }
            doc.add(table);
            doc.close();
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar PDF", e);
        }
        return baos.toByteArray();
    }

    // ---- Excel: Relatório Financeiro ----
    public byte[] generateFinancialReportExcel(LocalDateTime from, LocalDateTime to) throws IOException {
        List<ServiceOrder> orders = soRepo.findAll(
                ServiceOrderSpec.build(ServiceOrderStatus.DELIVERED, null, null, null, null, null, from, to),
                Pageable.unpaged()).getContent();

        try (XSSFWorkbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet("Faturamento");
            CellStyle headerStyle = wb.createCellStyle();
            Font font = wb.createFont();
            font.setBold(true);
            headerStyle.setFont(font);

            Row header = sheet.createRow(0);
            String[] cols = { "Nº OS", "Data Entrega", "Cliente", "Mão de Obra", "Peças", "Desconto (%)", "Total" };
            for (int i = 0; i < cols.length; i++) {
                Cell c = header.createCell(i);
                c.setCellValue(cols[i]);
                c.setCellStyle(headerStyle);
            }
            int rowIdx = 1;
            for (ServiceOrder so : orders) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(so.getOrderNumber());
                row.createCell(1).setCellValue(so.getDeliveryDate() != null ? so.getDeliveryDate().format(FMT) : "");
                row.createCell(2).setCellValue(so.getCustomer().getName());
                row.createCell(3).setCellValue(so.getLaborTotal().doubleValue());
                row.createCell(4).setCellValue(so.getPartsTotal().doubleValue());
                row.createCell(5).setCellValue(so.getDiscountPercent().doubleValue());
                row.createCell(6).setCellValue(so.getTotalAmount().doubleValue());
            }
            for (int i = 0; i < cols.length; i++)
                sheet.autoSizeColumn(i);

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            wb.write(baos);
            return baos.toByteArray();
        }
    }

    // ---- Excel: Relatório de Estoque ----
    public byte[] generateStockReportExcel() throws IOException {
        List<Part> parts = partRepo.findAll();
        try (XSSFWorkbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet("Estoque");
            Row header = sheet.createRow(0);
            String[] cols = { "Código", "Nome", "Categoria", "Preço Custo", "Preço Venda", "Estoque", "Mín. Estoque",
                    "Status" };
            for (int i = 0; i < cols.length; i++)
                header.createCell(i).setCellValue(cols[i]);
            int r = 1;
            for (Part p : parts) {
                Row row = sheet.createRow(r++);
                row.createCell(0).setCellValue(p.getCode());
                row.createCell(1).setCellValue(p.getName());
                row.createCell(2).setCellValue(p.getCategory().name());
                row.createCell(3).setCellValue(p.getCostPrice().doubleValue());
                row.createCell(4).setCellValue(p.getSalePrice().doubleValue());
                row.createCell(5).setCellValue(p.getStockQuantity());
                row.createCell(6).setCellValue(p.getMinStockLevel());
                row.createCell(7).setCellValue(p.getStockQuantity() <= p.getMinStockLevel() ? "BAIXO" : "OK");
            }
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            wb.write(baos);
            return baos.toByteArray();
        }
    }

    // ---- PDF: Faturamento ----
    public byte[] generateFinancialReportPdf(LocalDateTime from, LocalDateTime to) {
        List<ServiceOrder> orders = soRepo.findAll(
                ServiceOrderSpec.build(ServiceOrderStatus.DELIVERED, null, null, null, null, null, from, to),
                Pageable.unpaged()).getContent();
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try {
            PdfDocument pdf = new PdfDocument(new PdfWriter(baos));
            Document doc = new Document(pdf);
            doc.add(new Paragraph("Relatório de Faturamento").setBold().setFontSize(16));
            doc.add(new Paragraph("Período: " + from.format(FMT) + " a " + to.format(FMT)));
            Table table = new Table(new float[] { 100, 120, 80, 80, 60, 80 });
            table.addHeaderCell("Nº OS");
            table.addHeaderCell("Cliente");
            table.addHeaderCell("Mão de Obra");
            table.addHeaderCell("Peças");
            table.addHeaderCell("Desc.%");
            table.addHeaderCell("Total");
            for (ServiceOrder so : orders) {
                table.addCell(so.getOrderNumber());
                table.addCell(so.getCustomer().getName());
                table.addCell(so.getLaborTotal().toPlainString());
                table.addCell(so.getPartsTotal().toPlainString());
                table.addCell(so.getDiscountPercent().toPlainString());
                table.addCell(so.getTotalAmount().toPlainString());
            }
            doc.add(table);
            doc.close();
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar PDF", e);
        }
        return baos.toByteArray();
    }

    // ---- Excel: OS ----
    public byte[] generateServiceOrderReportExcel(LocalDateTime from, LocalDateTime to) throws IOException {
        List<ServiceOrder> orders = soRepo.findAll(
                ServiceOrderSpec.build(null, null, null, null, null, null, from, to),
                Pageable.unpaged()).getContent();
        try (XSSFWorkbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet("Ordens de Serviço");
            Row header = sheet.createRow(0);
            String[] cols = { "Nº OS", "Cliente", "Veículo", "Status", "Entrada", "Total" };
            for (int i = 0; i < cols.length; i++)
                header.createCell(i).setCellValue(cols[i]);
            int r = 1;
            for (ServiceOrder so : orders) {
                Row row = sheet.createRow(r++);
                row.createCell(0).setCellValue(so.getOrderNumber());
                row.createCell(1).setCellValue(so.getCustomer().getName());
                row.createCell(2).setCellValue(so.getVehicle().getLicensePlate().getValue());
                row.createCell(3).setCellValue(so.getStatus().name());
                row.createCell(4).setCellValue(so.getEntryDate() != null ? so.getEntryDate().format(FMT) : "");
                row.createCell(5).setCellValue(so.getTotalAmount().doubleValue());
            }
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            wb.write(baos);
            return baos.toByteArray();
        }
    }

    // ---- PDF: Serviços Realizados ----
    public byte[] generateServicesPerformedPdf(LocalDateTime from, LocalDateTime to) {
        List<ServiceOrder> orders = soRepo.findAll(
                ServiceOrderSpec.build(null, null, null, null, null, null, from, to),
                Pageable.unpaged()).getContent();
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try {
            PdfDocument pdf = new PdfDocument(new PdfWriter(baos));
            Document doc = new Document(pdf);
            doc.add(new Paragraph("Serviços Realizados").setBold().setFontSize(16));
            doc.add(new Paragraph("Período: " + from.format(FMT) + " a " + to.format(FMT)));
            Table table = new Table(new float[] { 100, 200, 50, 80 });
            table.addHeaderCell("Nº OS");
            table.addHeaderCell("Serviço");
            table.addHeaderCell("Qtd");
            table.addHeaderCell("Total");
            for (ServiceOrder so : orders) {
                so.getItems().forEach(item -> {
                    table.addCell(so.getOrderNumber());
                    table.addCell(item.getService().getName());
                    table.addCell(String.valueOf(item.getQuantity()));
                    table.addCell(item.getTotalPrice().toPlainString());
                });
            }
            doc.add(table);
            doc.close();
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar PDF", e);
        }
        return baos.toByteArray();
    }

    // ---- Excel: Serviços Realizados ----
    public byte[] generateServicesPerformedExcel(LocalDateTime from, LocalDateTime to) throws IOException {
        List<ServiceOrder> orders = soRepo.findAll(
                ServiceOrderSpec.build(null, null, null, null, null, null, from, to),
                Pageable.unpaged()).getContent();
        try (XSSFWorkbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet("Serviços Realizados");
            Row header = sheet.createRow(0);
            String[] cols = { "Nº OS", "Serviço", "Quantidade", "Preço Unit.", "Total" };
            for (int i = 0; i < cols.length; i++)
                header.createCell(i).setCellValue(cols[i]);
            int[] r = { 1 };
            orders.forEach(so -> so.getItems().forEach(item -> {
                Row row = sheet.createRow(r[0]++);
                row.createCell(0).setCellValue(so.getOrderNumber());
                row.createCell(1).setCellValue(item.getService().getName());
                row.createCell(2).setCellValue(item.getQuantity());
                row.createCell(3).setCellValue(item.getUnitPrice().doubleValue());
                row.createCell(4).setCellValue(item.getTotalPrice().doubleValue());
            }));
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            wb.write(baos);
            return baos.toByteArray();
        }
    }

    // ---- PDF: Peças Utilizadas ----
    public byte[] generatePartsUsedPdf(LocalDateTime from, LocalDateTime to) {
        List<PartUsage> usages = partUsageRepo.findAll();
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try {
            PdfDocument pdf = new PdfDocument(new PdfWriter(baos));
            Document doc = new Document(pdf);
            doc.add(new Paragraph("Peças Utilizadas").setBold().setFontSize(16));
            doc.add(new Paragraph("Período: " + from.format(FMT) + " a " + to.format(FMT)));
            Table table = new Table(new float[] { 80, 150, 50, 80, 80 });
            table.addHeaderCell("Código");
            table.addHeaderCell("Peça");
            table.addHeaderCell("Qtd");
            table.addHeaderCell("Preço Unit.");
            table.addHeaderCell("Total");
            for (PartUsage u : usages) {
                table.addCell(u.getPart().getCode());
                table.addCell(u.getPart().getName());
                table.addCell(String.valueOf(u.getQuantity()));
                table.addCell(u.getUnitPrice().toPlainString());
                table.addCell(u.getTotalPrice().toPlainString());
            }
            doc.add(table);
            doc.close();
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar PDF", e);
        }
        return baos.toByteArray();
    }

    // ---- Excel: Peças Utilizadas ----
    public byte[] generatePartsUsedExcel(LocalDateTime from, LocalDateTime to) throws IOException {
        List<PartUsage> usages = partUsageRepo.findAll();
        try (XSSFWorkbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet("Peças Utilizadas");
            Row header = sheet.createRow(0);
            String[] cols = { "Código", "Peça", "Quantidade", "Preço Custo", "Preço Venda", "Total" };
            for (int i = 0; i < cols.length; i++)
                header.createCell(i).setCellValue(cols[i]);
            int r = 1;
            for (PartUsage u : usages) {
                Row row = sheet.createRow(r++);
                row.createCell(0).setCellValue(u.getPart().getCode());
                row.createCell(1).setCellValue(u.getPart().getName());
                row.createCell(2).setCellValue(u.getQuantity());
                row.createCell(3).setCellValue(u.getPart().getCostPrice().doubleValue());
                row.createCell(4).setCellValue(u.getUnitPrice().doubleValue());
                row.createCell(5).setCellValue(u.getTotalPrice().doubleValue());
            }
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            wb.write(baos);
            return baos.toByteArray();
        }
    }

    // ---- PDF: Inventário ----
    public byte[] generateStockReportPdf() {
        List<Part> parts = partRepo.findAll();
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try {
            PdfDocument pdf = new PdfDocument(new PdfWriter(baos));
            Document doc = new Document(pdf);
            doc.add(new Paragraph("Relatório de Estoque").setBold().setFontSize(16));
            Table table = new Table(new float[] { 70, 150, 60, 70, 70, 50 });
            table.addHeaderCell("Código");
            table.addHeaderCell("Nome");
            table.addHeaderCell("Categoria");
            table.addHeaderCell("Custo");
            table.addHeaderCell("Venda");
            table.addHeaderCell("Estoque");
            for (Part p : parts) {
                table.addCell(p.getCode());
                table.addCell(p.getName());
                table.addCell(p.getCategory().name());
                table.addCell(p.getCostPrice().toPlainString());
                table.addCell(p.getSalePrice().toPlainString());
                table.addCell(String.valueOf(p.getStockQuantity()));
            }
            doc.add(table);
            doc.close();
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar PDF", e);
        }
        return baos.toByteArray();
    }

    // ---- PDF: Produtividade por Mecânico ----
    public byte[] generateMechanicProductivityPdf(LocalDateTime from, LocalDateTime to) {
        List<ServiceOrder> orders = soRepo.findAll(
                ServiceOrderSpec.build(ServiceOrderStatus.DELIVERED, null, null, null, null, null, from, to),
                Pageable.unpaged()).getContent();
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try {
            PdfDocument pdf = new PdfDocument(new PdfWriter(baos));
            Document doc = new Document(pdf);
            doc.add(new Paragraph("Produtividade por Mecânico").setBold().setFontSize(16));
            doc.add(new Paragraph("Período: " + from.format(FMT) + " a " + to.format(FMT)));
            Table table = new Table(new float[] { 150, 80, 80 });
            table.addHeaderCell("Mecânico");
            table.addHeaderCell("OS Entregues");
            table.addHeaderCell("Total Gerado");
            orders.stream()
                    .filter(so -> so.getMechanic() != null)
                    .collect(java.util.stream.Collectors.groupingBy(so -> so.getMechanic().getName()))
                    .forEach((mechanic, soList) -> {
                        table.addCell(mechanic);
                        table.addCell(String.valueOf(soList.size()));
                        table.addCell(soList.stream().map(ServiceOrder::getTotalAmount)
                                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add).toPlainString());
                    });
            doc.add(table);
            doc.close();
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar PDF", e);
        }
        return baos.toByteArray();
    }

    // ---- Excel: Produtividade por Mecânico ----
    public byte[] generateMechanicProductivityExcel(LocalDateTime from, LocalDateTime to) throws IOException {
        List<ServiceOrder> orders = soRepo.findAll(
                ServiceOrderSpec.build(ServiceOrderStatus.DELIVERED, null, null, null, null, null, from, to),
                Pageable.unpaged()).getContent();
        try (XSSFWorkbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet("Produtividade Mecânicos");
            Row header = sheet.createRow(0);
            String[] cols = { "Mecânico", "OS Entregues", "Total Gerado (R$)" };
            for (int i = 0; i < cols.length; i++)
                header.createCell(i).setCellValue(cols[i]);
            int[] r = { 1 };
            orders.stream()
                    .filter(so -> so.getMechanic() != null)
                    .collect(java.util.stream.Collectors.groupingBy(so -> so.getMechanic().getName()))
                    .forEach((mechanic, soList) -> {
                        Row row = sheet.createRow(r[0]++);
                        row.createCell(0).setCellValue(mechanic);
                        row.createCell(1).setCellValue(soList.size());
                        row.createCell(2).setCellValue(soList.stream().map(ServiceOrder::getTotalAmount)
                                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add).doubleValue());
                    });
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            wb.write(baos);
            return baos.toByteArray();
        }
    }
}
