import re
from django import forms
from .models import MensajeEditorial

TELEFONO_PERMITIDO_RE = re.compile(r"^[0-9\s+\-()]+$")


class ContactoForm(forms.ModelForm):
    nombre = forms.CharField(
        max_length=150,
        required=True,
        error_messages={
            "required": "Por favor ingresa tu nombre.",
            "max_length": "El nombre no puede superar los 150 caracteres.",
        },
        widget=forms.TextInput(attrs={
            "class": "bev-form-input",
            "placeholder": "Ej. Laura",
            "autocomplete": "given-name",
            "minlength": "2",
            "maxlength": "150",
            "required": True,
        }),
    )
    apellido = forms.CharField(
        max_length=150,
        required=True,
        error_messages={
            "required": "Por favor ingresa tu apellido.",
            "max_length": "El apellido no puede superar los 150 caracteres.",
        },
        widget=forms.TextInput(attrs={
            "class": "bev-form-input",
            "placeholder": "Ej. Mendoza",
            "autocomplete": "family-name",
            "minlength": "2",
            "maxlength": "150",
            "required": True,
        }),
    )
    telefono = forms.CharField(
        max_length=30,
        required=True,
        error_messages={
            "required": "Por favor ingresa tu teléfono o WhatsApp.",
            "max_length": "El teléfono no puede superar los 30 caracteres.",
        },
        widget=forms.TextInput(attrs={
            "type": "tel",
            "inputmode": "tel",
            "class": "bev-form-input",
            "placeholder": "+57 300 000 0000",
            "autocomplete": "tel",
            "maxlength": "30",
            "required": True,
        }),
    )
    correo = forms.EmailField(
        required=True,
        error_messages={
            "required": "Por favor ingresa tu correo electrónico.",
            "invalid": "Ingresa un correo electrónico válido (ej. nombre@correo.com).",
        },
        widget=forms.EmailInput(attrs={
            "class": "bev-form-input",
            "placeholder": "nombre@correo.com",
            "autocomplete": "email",
            "required": True,
        }),
    )
    asunto = forms.CharField(
        max_length=200,
        required=True,
        error_messages={
            "required": "Por favor indica el motivo o asunto de tu mensaje.",
            "max_length": "El asunto no puede superar los 200 caracteres.",
        },
        widget=forms.TextInput(attrs={
            "class": "bev-form-input",
            "placeholder": "Ej. Consulta sobre un libro, envío o manuscrito",
            "list": "bevAsuntoSugerencias",
            "minlength": "4",
            "maxlength": "200",
            "required": True,
        }),
    )
    mensaje = forms.CharField(
        required=True,
        error_messages={
            "required": "Por favor escribe tu mensaje.",
        },
        widget=forms.Textarea(attrs={
            "class": "bev-form-input bev-form-textarea",
            "placeholder": "Cuéntanos en qué podemos ayudarte (mínimo 15 caracteres)...",
            "rows": 5,
            "minlength": "15",
            "maxlength": "500",
            "required": True,
        }),
    )

    class Meta:
        model = MensajeEditorial
        fields = ["nombre", "apellido", "telefono", "correo", "asunto", "mensaje"]

    def clean_nombre(self):
        valor = (self.cleaned_data.get("nombre") or "").strip()
        if not valor:
            raise forms.ValidationError("Por favor ingresa tu nombre.")
        if len(valor) < 2:
            raise forms.ValidationError("El nombre debe tener al menos 2 caracteres.")
        return valor

    def clean_apellido(self):
        valor = (self.cleaned_data.get("apellido") or "").strip()
        if not valor:
            raise forms.ValidationError("Por favor ingresa tu apellido.")
        if len(valor) < 2:
            raise forms.ValidationError("El apellido debe tener al menos 2 caracteres.")
        return valor

    def clean_telefono(self):
        valor = (self.cleaned_data.get("telefono") or "").strip()
        if not valor:
            raise forms.ValidationError("Por favor ingresa tu teléfono o WhatsApp.")
        if not TELEFONO_PERMITIDO_RE.fullmatch(valor):
            raise forms.ValidationError(
                "El teléfono solo puede contener dígitos, espacios y los símbolos +, -, ( )."
            )
        digitos = re.sub(r"\D", "", valor)
        if len(digitos) < 7 or len(digitos) > 15:
            raise forms.ValidationError(
                "Ingresa un número de teléfono válido entre 7 y 15 dígitos."
            )
        return valor

    def clean_correo(self):
        valor = (self.cleaned_data.get("correo") or "").strip()
        if not valor:
            raise forms.ValidationError("Por favor ingresa tu correo electrónico.")
        return valor

    def clean_asunto(self):
        valor = (self.cleaned_data.get("asunto") or "").strip()
        if not valor:
            raise forms.ValidationError("Por favor indica el asunto de tu mensaje.")
        if len(valor) < 4:
            raise forms.ValidationError("El asunto debe tener al menos 4 caracteres.")
        return valor

    def clean_mensaje(self):
        valor = (self.cleaned_data.get("mensaje") or "").strip()
        if not valor:
            raise forms.ValidationError("Por favor escribe tu mensaje.")
        if len(valor) < 15:
            raise forms.ValidationError(
                "El mensaje debe tener al menos 15 caracteres para poder ayudarte mejor."
            )
        if len(valor) > 500:
            raise forms.ValidationError("El mensaje no puede superar los 500 caracteres.")
        return valor

    def full_clean(self):
        super().full_clean()
        for field_name in self.errors:
            if field_name in self.fields:
                widget = self.fields[field_name].widget
                css = widget.attrs.get("class", "")
                if "is-invalid" not in css:
                    widget.attrs["class"] = f"{css} is-invalid".strip()
                widget.attrs["aria-invalid"] = "true"
